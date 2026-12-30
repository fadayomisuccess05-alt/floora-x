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
import { notifyFollowersOfNewListing } from "@/lib/notifications";
import { notifyMatchingAlerts } from "@/lib/alerts";

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
const MIN_VIDEO_DURATION = 90; // 1 minute 30 seconds in seconds
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

export async function adminCreateProperty(
  input: unknown,
  media: { file: File; existingId?: string; kind?: "IMAGE" | "VIDEO" }[]
): Promise<{ ok: true; propertyId: string } | Fail> {
  const admin = await requireUser(["ADMIN"]);

  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the form.");
  const d = parsed.data;

  const category = await db.propertyCategory.findFirst({ where: { id: d.categoryId, active: true } });
  if (!category) return fail("Choose a valid property category.");

  const pricePeriod: "YEAR" | "MONTH" | "DAY" | "ONE_OFF" =
    d.transactionType === "FOR_SALE" ? "ONE_OFF" : d.pricePeriod === "ONE_OFF" ? "YEAR" : d.pricePeriod;

  const amenities = await db.amenity.findMany({
    where: { id: { in: d.amenityIds }, active: true },
    select: { id: true },
  });

  const now = new Date();

  const created = await db.property.create({
    data: {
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
      postedById: admin.id,
      amenities: { connect: amenities.map((a) => ({ id: a.id })) },
    },
  });

  // Upload media (images and videos)
  const supabase = createAdminClient();
  const storageKeys: string[] = [];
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

  let videoCount = 0;

  for (let i = 0; i < media.length; i++) {
    const item = media[i];
    const file = item.file;
    const kind = item.kind ?? (VIDEO_TYPES.includes(file.type) ? "VIDEO" : "IMAGE");

    // Validate file type
    if (kind === "IMAGE" && !IMAGE_TYPES.includes(file.type)) {
      return fail("Images must be JPG, PNG or WebP.");
    }
    if (kind === "VIDEO" && !VIDEO_TYPES.includes(file.type)) {
      return fail("Videos must be MP4, WebM or MOV format.");
    }

    // Validate file size
    const maxBytes = kind === "IMAGE" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      return fail(`Each ${kind.toLowerCase()} must be under ${kind === "IMAGE" ? "10 MB" : "100 MB"}.`);
    }

    // For videos, we can't easily check duration server-side without downloading
    // We'll rely on client-side validation and trust but verify later if needed

    const path = `${created.id}/${randomUUID()}.${EXT[file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from(PROPERTY_BUCKET)
      .upload(path, file, {
        contentType: file.type,
      });

    if (uploadError) {
      console.error(`Failed to upload ${kind.toLowerCase()} ${i}:`, uploadError.message);
      continue;
    }

    storageKeys.push(path);

    const row: typeof rows[0] = {
      propertyId: created.id,
      kind,
      storageKey: path,
      sortOrder: i,
      isCover: i === 0 && videoCount === 0, // First image is cover, or first video if no images
      mimeType: file.type,
      sizeBytes: file.size,
    };

    if (kind === "VIDEO") {
      videoCount++;
      // Note: Duration and thumbnail will be populated client-side or via a separate processing step
    }

    rows.push(row);
  }

  // Process photo fingerprints for duplicate detection (images only)
  let duplicates = 0;
  const imageStorageKeys = storageKeys.filter((_, i) => {
    const item = media[i];
    return item.kind ?? (VIDEO_TYPES.includes(item.file.type) ? "VIDEO" : "IMAGE") === "IMAGE";
  });
  if (imageStorageKeys.length > 0) {
    try {
      const result = await processPhotoFingerprints(created.id, admin.id, imageStorageKeys);
      duplicates = result.duplicates.length;
    } catch (fpError) {
      console.error("Photo fingerprint processing failed:", fpError);
    }
  }

  // Admin-created properties are ALWAYS PUBLISHED immediately, regardless of feature flag
  const status = "PUBLISHED" as const;

  await db.$transaction([
    db.propertyMedia.deleteMany({ where: { propertyId: created.id } }),
    db.propertyMedia.createMany({ data: rows }),
    db.property.update({
      where: { id: created.id },
      data: {
        listingStatus: status,
        publishedAt: now,
        expiresAt: new Date(now.getTime() + LISTING_DAYS * 24 * 60 * 60 * 1000),
        lastConfirmedAt: now,
      },
    }),
    db.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PROPERTY_CREATED_BY_ADMIN",
        entityType: "Property",
        entityId: created.id,
        newValues: {
          status,
          photos: rows.filter(r => r.kind === "IMAGE").length,
          videos: rows.filter(r => r.kind === "VIDEO").length,
          duplicates,
          postedById: admin.id,
          title: created.title,
        },
      },
    }),
  ]);

  // Notify followers and alerts since it's immediately published
  await notifyFollowersOfNewListing(created.id);
  await notifyMatchingAlerts(created.id);

  revalidatePath("/dashboard/admin/listings");
  revalidatePath("/");
  revalidatePath("/search");
  return { ok: true, propertyId: created.id };
}

const cap = uploadCap(20); // Admin can upload up to 20 media items (photos + videos)
const MAX_VIDEOS = 3; // Max 3 videos per listing

export async function adminGetUploadUrls(
  propertyId: string,
  files: { mime: string; size: number }[]
): Promise<{ ok: true; bucket: string; items: { path: string; token: string }[] } | Fail> {
  const admin = await requireUser(["ADMIN"]);

  const p = await db.property.findUnique({
    where: { id: propertyId, postedById: admin.id },
  });
  if (!p) return fail("Property not found.");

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
        return fail("Each video must be under 100 MB.");
      }
    } else {
      if (f.size <= 0 || f.size > MAX_IMAGE_BYTES) {
        return fail("Each photo must be a JPG, PNG or WebP image under 10 MB.");
      }
    }
  }

  const client = createAdminClient();
  const items: { path: string; token: string }[] = [];

  for (const f of files) {
    const path = `${p.id}/${randomUUID()}.${EXT[f.mime]}`;
    const { data, error } = await client.storage.from(PROPERTY_BUCKET).createSignedUploadUrl(path);

    if (error || !data) {
      console.error("createSignedUploadUrl failed:", error?.message);
      return fail("Could not prepare the upload. Please try again.");
    }

    items.push({ path, token: data.token });
  }

  return { ok: true, bucket: PROPERTY_BUCKET, items };
}