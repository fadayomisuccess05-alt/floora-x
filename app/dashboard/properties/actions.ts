"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { isEnabled } from "@/lib/flags";
import { getLimits } from "@/lib/entitlements";
import { createAdminClient, PROPERTY_BUCKET } from "@/lib/supabase/admin";
import { propertySchema, uploadCap, LISTING_DAYS } from "@/lib/properties/schema";
import { processPhotoFingerprints, addWatermark } from "@/lib/properties/photo-dedup";

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB (Supabase free plan per-file cap)
const MIN_VIDEO_DURATION = 90; // 1 minute 30 seconds in seconds
const MAX_VIDEOS = 3; // Max 3 videos per listing
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

async function requirePoster() {
  const user = await requireUser(["LANDLORD", "AGENT", "AGENCY"]);
  const idChecked = await db.verification.findFirst({
    where: { userId: user.id, type: "NIN", status: "VERIFIED" },
  });
  return { user, idChecked: !!idChecked };
}

export async function createListing(
  input: unknown,
  draftId?: string
): Promise<{ ok: true; propertyId: string } | Fail> {
  const { user, idChecked } = await requirePoster();
  if (!idChecked) return fail("Complete ID verification before listing a property.");

  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the form.");
  const d = parsed.data;

  const category = await db.propertyCategory.findFirst({ where: { id: d.categoryId, active: true } });
  if (!category) return fail("Choose a valid property category.");

  // Plan limits (they only apply once Monetization is switched on)
  const limits = await getLimits(user.id);
  if (Number.isFinite(limits.maxActiveListings)) {
    const active = await db.property.count({
      where: {
        postedById: user.id,
        listingStatus: { in: ["PENDING_REVIEW", "PUBLISHED", "RESERVED"] },
        ...(draftId ? { id: { not: draftId } } : {}),
      },
    });
    if (active >= limits.maxActiveListings) {
      return fail("You have reached the number of listings allowed on your plan. Upgrade to add more.");
    }
  }

  const pricePeriod: "YEAR" | "MONTH" | "DAY" | "ONE_OFF" =
    d.transactionType === "FOR_SALE" ? "ONE_OFF" : d.pricePeriod === "ONE_OFF" ? "YEAR" : d.pricePeriod;

  const amenities = await db.amenity.findMany({
    where: { id: { in: d.amenityIds }, active: true },
    select: { id: true },
  });

  const data = {
    title: d.title,
    description: d.description,
    categoryId: category.id,
    transactionType: d.transactionType,
    state: d.state,
    lga: d.lga || null,
    city: d.city,
    neighbourhood: d.neighbourhood || null,
    streetAddress: d.streetAddress || null,
    hideExactAddress: d.hideExactAddress,
    bedrooms: category.hasRooms ? d.bedrooms : null,
    bathrooms: category.hasRooms ? d.bathrooms : null,
    toilets: category.hasRooms ? d.toilets : null,
    parkingSpaces: d.parkingSpaces,
    sizeSqm: d.sizeSqm,
    furnishing: d.furnishing,
    yearBuilt: d.yearBuilt,
    priceNaira: BigInt(d.priceNaira),
    pricePeriod,
    negotiable: d.negotiable,
    additionalCharges: d.additionalCharges,
  };

  if (draftId) {
    const existing = await db.property.findFirst({
      where: { id: draftId, postedById: user.id, listingStatus: "DRAFT" },
    });
    if (!existing) return fail("This draft no longer exists. Please start again.");
    await db.property.update({
      where: { id: draftId },
      data: { ...data, amenities: { set: amenities.map((a) => ({ id: a.id })) } },
    });
    return { ok: true, propertyId: draftId };
  }

  const membership =
    user.accountType === "AGENCY"
      ? await db.agencyMembership.findFirst({
          where: { userId: user.id, status: "ACTIVE", role: { in: ["OWNER", "ADMINISTRATOR"] } },
        })
      : null;

  const created = await db.property.create({
    data: {
      ...data,
      postedById: user.id,
      agencyId: membership?.agencyId ?? null,
      amenities: { connect: amenities.map((a) => ({ id: a.id })) },
    },
  });
  return { ok: true, propertyId: created.id };
}

export async function getPropertyUploadUrls(
  propertyId: string,
  files: { mime: string; size: number }[]
): Promise<{ ok: true; bucket: string; items: { path: string; token: string }[] } | Fail> {
  const { user, idChecked } = await requirePoster();
  if (!idChecked) return fail("Complete ID verification first.");

  const p = await db.property.findFirst({
    where: { id: propertyId, postedById: user.id, listingStatus: "DRAFT" },
  });
  if (!p) return fail("Listing not found.");

  const limits = await getLimits(user.id);
  const cap = uploadCap(limits.maxPhotosPerListing);
  if (files.length < 1 || files.length > cap) return fail(`Add between 1 and ${cap} media items.`);

  let videoCount = 0;
  for (const f of files) {
    const isVideo = VIDEO_TYPES.includes(f.mime);
    const isImage = IMAGE_TYPES.includes(f.mime);

    if (!isVideo && !isImage) {
      return fail("Files must be JPG, PNG, WebP images or MP4, WebM, MOV videos.");
    }

    if (isVideo) {
      videoCount++;
      if (videoCount > MAX_VIDEOS) {
        return fail(`Maximum ${MAX_VIDEOS} videos allowed per listing.`);
      }
      if (f.size <= 0 || f.size > MAX_VIDEO_BYTES) {
        return fail("Each video must be under 50 MB.");
      }
    } else {
      if (f.size <= 0 || f.size > MAX_IMAGE_BYTES) {
        return fail("Each photo must be a JPG, PNG or WebP image under 10 MB.");
      }
    }
  }

  const admin = createAdminClient();
  const items: { path: string; token: string }[] = [];
  for (const f of files) {
    const path = `${p.id}/${randomUUID()}.${EXT[f.mime]}`;
    const { data, error } = await admin.storage.from(PROPERTY_BUCKET).createSignedUploadUrl(path);
    if (error || !data) {
      console.error("createSignedUploadUrl (property) failed:", error?.message);
      return fail("Could not prepare the upload. Please try again.");
    }
    items.push({ path, token: data.token });
  }
  return { ok: true, bucket: PROPERTY_BUCKET, items };
}

export async function finalizeListing(
  propertyId: string,
  mediaItems: { path: string; kind?: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string }[]
): Promise<{ ok: true; status: "PENDING_REVIEW" | "PUBLISHED"; duplicates?: number } | Fail> {
  const { user, idChecked } = await requirePoster();
  if (!idChecked) return fail("Complete ID verification first.");

  const p = await db.property.findFirst({
    where: { id: propertyId, postedById: user.id, listingStatus: "DRAFT" },
  });
  if (!p) return fail("Listing not found.");

  const limits = await getLimits(user.id);
  const cap = uploadCap(limits.maxPhotosPerListing);
  if (mediaItems.length < 1 || mediaItems.length > cap) return fail(`Add between 1 and ${cap} media items.`);

  // Check what really exists in storage. We don't trust the browser's word.
  const admin = createAdminClient();
  const { data: objects, error } = await admin.storage.from(PROPERTY_BUCKET).list(p.id, { limit: 100 });
  if (error || !objects) return fail("Could not check your media. Please try again.");
  const byName = new Map(objects.map((o) => [o.name, o]));

  const rows: {
    propertyId: string;
    kind: "IMAGE" | "VIDEO";
    storageKey: string;
    sortOrder: number;
    isCover: boolean;
    mimeType: string;
    sizeBytes: number;
    duration?: number;
    thumbnail?: string;
  }[] = [];
  const imageStorageKeys: string[] = [];

  let videoCount = 0;

  for (const [i, item] of mediaItems.entries()) {
    const path = item.path;
    if (!path.startsWith(`${p.id}/`)) return fail("Invalid media item.");
    const name = path.slice(p.id.length + 1);
    const obj = name.includes("/") ? undefined : byName.get(name);
    if (!obj) return fail("A media item did not upload. Please try again.");
    const mime = String(obj.metadata?.mimetype ?? "");
    const size = Number(obj.metadata?.size ?? 0);

    const isVideo = VIDEO_TYPES.includes(mime);
    const isImage = IMAGE_TYPES.includes(mime);

    if (!isVideo && !isImage) {
      return fail("Media items must be JPG, PNG, WebP images or MP4, WebM, MOV videos.");
    }

    if (isVideo) {
      videoCount++;
      if (videoCount > MAX_VIDEOS) {
        return fail(`Maximum ${MAX_VIDEOS} videos allowed per listing.`);
      }
      if (size <= 0 || size > MAX_VIDEO_BYTES) {
        return fail("Each video must be under 50 MB.");
      }
    } else {
      if (size <= 0 || size > MAX_IMAGE_BYTES) {
        return fail("Each photo must be a JPG, PNG or WebP image under 10 MB.");
      }
    }

    if (isImage) {
      // Download, add watermark, re-upload for images
      const { data: fileData, error: downloadError } = await admin.storage.from(PROPERTY_BUCKET).download(path);
      if (downloadError || !fileData) {
        console.error(`Failed to download ${path} for watermarking:`, downloadError?.message);
        // Continue without watermark if download fails
        rows.push({
          propertyId: p.id,
          kind: "IMAGE" as const,
          storageKey: path,
          sortOrder: i,
          isCover: i === 0 && videoCount === 0,
          mimeType: mime,
          sizeBytes: size,
        });
        imageStorageKeys.push(path);
        continue;
      }

      const originalBuffer = Buffer.from(await fileData.arrayBuffer());

      // Add watermark
      let finalBuffer: Buffer;
      try {
        finalBuffer = await addWatermark(originalBuffer, {
          text: "Floora-X",
          opacity: 0.25,
          position: "bottom-right",
          fontSize: Math.max(18, Math.floor(Math.min(originalBuffer.length, 1000000) / 20000)),
        });
      } catch (wmError) {
        console.error(`Watermark failed for ${path}:`, wmError);
        finalBuffer = originalBuffer;
      }

      // Re-upload watermarked version
      const { error: uploadError } = await admin.storage.from(PROPERTY_BUCKET).upload(path, finalBuffer, {
        contentType: mime,
        upsert: true,
      });
      if (uploadError) {
        console.error(`Failed to re-upload watermarked ${path}:`, uploadError.message);
        // Fall back to original
        rows.push({
          propertyId: p.id,
          kind: "IMAGE" as const,
          storageKey: path,
          sortOrder: i,
          isCover: i === 0 && videoCount === 0,
          mimeType: mime,
          sizeBytes: size,
        });
        imageStorageKeys.push(path);
        continue;
      }

      rows.push({
        propertyId: p.id,
        kind: "IMAGE" as const,
        storageKey: path,
        sortOrder: i,
        isCover: i === 0 && videoCount === 0,
        mimeType: mime,
        sizeBytes: finalBuffer.length,
      });
      imageStorageKeys.push(path);
    } else {
      // Video - just add to rows
      rows.push({
        propertyId: p.id,
        kind: "VIDEO" as const,
        storageKey: path,
        sortOrder: i,
        isCover: i === 0 && videoCount === 1 && imageStorageKeys.length === 0, // First video is cover if no images
        mimeType: mime,
        sizeBytes: size,
        duration: item.duration,
        thumbnail: item.thumbnail,
      });
    }
  }

  // Process photo fingerprints for duplicate detection (images only)
  let duplicates = 0;
  if (imageStorageKeys.length > 0) {
    try {
      const result = await processPhotoFingerprints(p.id, user.id, imageStorageKeys);
      duplicates = result.duplicates.length;

      // Log duplicates for admin review
      if (duplicates > 0) {
        await db.auditLog.create({
          data: {
            actorId: user.id,
            action: "DUPLICATE_PHOTOS_DETECTED",
            entityType: "Property",
            entityId: p.id,
            newValues: {
              duplicates: result.duplicates.map((d) => ({
                storageKey: d.storageKey,
                matchedWith: d.matchedWith,
                distance: d.distance,
              })),
            },
          },
        });
      }
    } catch (fpError) {
      console.error("Photo fingerprint processing failed:", fpError);
      // Don't fail the listing - just log and continue
    }
  }

  const auto = await isEnabled("listing_auto_publish");
  const status = auto ? ("PUBLISHED" as const) : ("PENDING_REVIEW" as const);
  const now = new Date();

  await db.$transaction([
    db.propertyMedia.deleteMany({ where: { propertyId: p.id } }),
    db.propertyMedia.createMany({ data: rows }),
    db.property.update({
      where: { id: p.id },
      data: {
        listingStatus: status,
        ...(auto
          ? {
              publishedAt: now,
              expiresAt: new Date(now.getTime() + LISTING_DAYS * 24 * 60 * 60 * 1000),
              lastConfirmedAt: now,
            }
          : {}),
      },
    }),
    db.auditLog.create({
      data: {
        actorId: user.id,
        action: "PROPERTY_SUBMITTED",
        entityType: "Property",
        entityId: p.id,
        newValues: {
          status,
          photos: rows.filter(r => r.kind === "IMAGE").length,
          videos: rows.filter(r => r.kind === "VIDEO").length,
          duplicates
        },
      },
    }),
  ]);

  revalidatePath("/dashboard/properties");
  return { ok: true, status, duplicates };
}