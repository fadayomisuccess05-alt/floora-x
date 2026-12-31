"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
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
const MAX_VIDEOS = 3;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

type OrderItem =
  | { existingId: string }
  | { path: string; kind?: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string };

export async function adminGetEditUploadUrls(
  propertyId: string,
  files: { mime: string; size: number }[]
): Promise<{ ok: true; bucket: string; items: { path: string; token: string }[] } | Fail> {
  const admin = await requireUser(["ADMIN"]);

  const p = await db.property.findUnique({
    where: { id: propertyId },
  });
  if (!p) return fail("Property not found.");

  const cap = uploadCap(20);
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

export async function adminSaveListing(
  propertyId: string,
  input: unknown,
  order: OrderItem[]
): Promise<{ ok: true; status: "PUBLISHED" } | Fail> {
  const admin = await requireUser(["ADMIN"]);

  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the form.");
  const d = parsed.data;

  const old = await db.property.findUnique({
    where: { id: propertyId },
    include: { media: true, amenities: { select: { id: true } } },
  });
  if (!old) return fail("Property not found.");

  const category = await db.propertyCategory.findFirst({ where: { id: d.categoryId, active: true } });
  if (!category) return fail("Choose a valid property category.");

  const cap = uploadCap(20);
  if (!Array.isArray(order) || order.length < 1 || order.length > cap) {
    return fail(`Keep between 1 and ${cap} media items.`);
  }

  // Check the media list the browser sent
  const existingIds = new Set(old.media.map((m) => m.id));
  const keptIds = new Set<string>();
  const newPaths: string[] = [];
  for (const item of order) {
    if (typeof item !== "object" || item === null) return fail("Invalid media list.");
    if ("existingId" in item && typeof item.existingId === "string") {
      if (!existingIds.has(item.existingId) || keptIds.has(item.existingId)) return fail("Invalid media list.");
      keptIds.add(item.existingId);
    } else if ("path" in item && typeof item.path === "string") {
      const rest = item.path.slice(old.id.length + 1);
      if (!item.path.startsWith(`${old.id}/`) || rest.includes("/")) return fail("Invalid media item.");
      if (old.media.some((m) => m.storageKey === item.path) || newPaths.includes(item.path)) {
        return fail("Invalid media list.");
      }
      newPaths.push(item.path);
    } else {
      return fail("Invalid media list.");
    }
  }

  // Check the new media items really are in storage
  const adminClient = createAdminClient();
  const newMeta = new Map<string, { mime: string; size: number; kind?: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string }>();
  let newVideoCount = 0;

  if (newPaths.length > 0) {
    const { data: objects, error } = await adminClient.storage.from(PROPERTY_BUCKET).list(old.id, { limit: 100 });
    if (error || !objects) return fail("Could not check your media. Please try again.");
    const byName = new Map(objects.map((o) => [o.name, o]));

    for (const item of order) {
      if ("path" in item) {
        const path = item.path;
        const obj = byName.get(path.slice(old.id.length + 1));
        if (!obj) return fail("A media item did not upload. Please try again.");
        const mime = String(obj.metadata?.mimetype ?? "");
        const size = Number(obj.metadata?.size ?? 0);

        const isVideo = VIDEO_TYPES.includes(mime);
        const isImage = IMAGE_TYPES.includes(mime);

        if (!isVideo && !isImage) {
          return fail("Media items must be JPG, PNG, WebP images or MP4, WebM, MOV videos.");
        }

        if (isVideo) {
          newVideoCount++;
          if (newVideoCount > MAX_VIDEOS) {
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

        newMeta.set(path, {
          mime,
          size,
          kind: isVideo ? "VIDEO" : "IMAGE",
          duration: item.duration,
          thumbnail: item.thumbnail,
        });
      }
    }
  }

  // Also count existing videos
  const existingVideoCount = old.media.filter(m => m.kind === "VIDEO" && keptIds.has(m.id)).length;
  if (existingVideoCount + newVideoCount > MAX_VIDEOS) {
    return fail(`Maximum ${MAX_VIDEOS} videos allowed per listing.`);
  }

  const amenities = await db.amenity.findMany({
    where: { id: { in: d.amenityIds }, active: true },
    select: { id: true },
  });

  const pricePeriod: "YEAR" | "MONTH" | "DAY" | "ONE_OFF" =
    d.transactionType === "FOR_SALE" ? "ONE_OFF" : d.pricePeriod === "ONE_OFF" ? "YEAR" : d.pricePeriod;

  const next = {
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

  // Did anything change?
  const norm = (v: unknown) => (v === undefined || v === "" ? null : v);
  const same = (a: unknown, b: unknown) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
  const pairs: [unknown, unknown][] = [
    [old.title, next.title],
    [old.description, next.description],
    [old.categoryId, next.categoryId],
    [old.transactionType, next.transactionType],
    [old.state, next.state],
    [old.lga, next.lga],
    [old.city, next.city],
    [old.neighbourhood, next.neighbourhood],
    [old.streetAddress, next.streetAddress],
    [old.bedrooms, next.bedrooms],
    [old.bathrooms, next.bathrooms],
    [old.toilets, next.toilets],
    [old.parkingSpaces, next.parkingSpaces],
    [old.sizeSqm, next.sizeSqm],
    [old.furnishing, next.furnishing],
    [old.yearBuilt, next.yearBuilt],
    [old.amenities.map((a) => a.id).sort(), amenities.map((a) => a.id).sort()],
  ];
  const removed = old.media.filter((m) => !keptIds.has(m.id));
  const material = pairs.some(([a, b]) => !same(a, b)) || removed.length > 0 || newPaths.length > 0;

  const now = new Date();

  await db.$transaction(async (tx) => {
    await tx.property.update({
      where: { id: old.id },
      data: {
        ...next,
        listingStatus: "PUBLISHED", // Admin edits always stay published
        publishedAt: now,
        expiresAt: new Date(now.getTime() + LISTING_DAYS * 24 * 60 * 60 * 1000),
        lastConfirmedAt: now,
        amenities: { set: amenities.map((a) => ({ id: a.id })) },
      },
    });
    if (removed.length > 0) {
      await tx.propertyMedia.deleteMany({ where: { id: { in: removed.map((r) => r.id) } } });
    }
    for (const [i, item] of order.entries()) {
      if ("existingId" in item) {
        await tx.propertyMedia.update({
          where: { id: item.existingId },
          data: { sortOrder: i, isCover: i === 0 },
        });
      } else {
        const meta = newMeta.get(item.path)!;
        const mediaData: any = {
          propertyId: old.id,
          kind: meta.kind ?? "IMAGE",
          storageKey: item.path,
          sortOrder: i,
          isCover: i === 0,
          mimeType: meta.mime,
          sizeBytes: meta.size,
        };
        if (meta.duration !== undefined) mediaData.duration = meta.duration;
        if (meta.thumbnail !== undefined) mediaData.thumbnail = meta.thumbnail;

        await tx.propertyMedia.create({
          data: mediaData,
        });
      }
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PROPERTY_EDITED_BY_ADMIN",
        entityType: "Property",
        entityId: old.id,
        previousValues: { status: old.listingStatus, materialChange: material },
        newValues: { status: "PUBLISHED" },
      },
    });
  });

  // Tidy up the files that were removed
  if (removed.length > 0) {
    await adminClient.storage.from(PROPERTY_BUCKET).remove(removed.map((r) => r.storageKey));
  }

  revalidatePath("/dashboard/admin/listings");
  revalidatePath(`/dashboard/admin/listings/${propertyId}`);
  revalidatePath("/");
  revalidatePath("/search");
  return { ok: true, status: "PUBLISHED" };
}