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
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function adminCreateProperty(
  input: unknown,
  photos: { file: File; existingId?: string }[]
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

  // Upload photos
  const supabase = createAdminClient();
  const storageKeys: string[] = [];
  const rows: {
    propertyId: string;
    kind: "IMAGE";
    storageKey: string;
    sortOrder: number;
    isCover: boolean;
    mimeType: string;
    sizeBytes: number;
  }[] = [];

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const path = `${created.id}/${randomUUID()}.${EXT[photo.file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from(PROPERTY_BUCKET)
      .upload(path, photo.file, {
        contentType: photo.file.type,
      });

    if (uploadError) {
      console.error(`Failed to upload photo ${i}:`, uploadError.message);
      continue;
    }

    storageKeys.push(path);

    rows.push({
      propertyId: created.id,
      kind: "IMAGE",
      storageKey: path,
      sortOrder: i,
      isCover: i === 0,
      mimeType: photo.file.type,
      sizeBytes: photo.file.size,
    });
  }

  // Process photo fingerprints for duplicate detection
  let duplicates = 0;
  if (storageKeys.length > 0) {
    try {
      const result = await processPhotoFingerprints(created.id, admin.id, storageKeys);
      duplicates = result.duplicates.length;
    } catch (fpError) {
      console.error("Photo fingerprint processing failed:", fpError);
    }
  }

  const auto = await isEnabled("listing_auto_publish");
  const status = auto ? ("PUBLISHED" as const) : ("PENDING_REVIEW" as const);

  await db.$transaction([
    db.propertyMedia.deleteMany({ where: { propertyId: created.id } }),
    db.propertyMedia.createMany({ data: rows }),
    db.property.update({
      where: { id: created.id },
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
        actorId: admin.id,
        action: "PROPERTY_CREATED_BY_ADMIN",
        entityType: "Property",
        entityId: created.id,
        newValues: {
          status,
          photos: rows.length,
          duplicates,
          postedById: admin.id,
          title: created.title,
        },
      },
    }),
  ]);

  if (!auto) {
    await notifyFollowersOfNewListing(created.id);
    await notifyMatchingAlerts(created.id);
  }

  revalidatePath("/dashboard/admin/listings");
  return { ok: true, propertyId: created.id };
}

const cap = uploadCap(20); // Admin can upload up to 20 photos

export async function adminGetUploadUrls(
  propertyId: string,
  files: { mime: string; size: number }[]
): Promise<{ ok: true; bucket: string; items: { path: string; token: string }[] } | Fail> {
  const admin = await requireUser(["ADMIN"]);

  const p = await db.property.findUnique({
    where: { id: propertyId, listedById: admin.id },
  });
  if (!p) return fail("Property not found.");

  if (files.length < 1 || files.length > cap) return fail(`Add between 1 and ${cap} photos.`);

  for (const f of files) {
    if (!IMAGE_TYPES.includes(f.mime) || f.size <= 0 || f.size > MAX_IMAGE_BYTES) {
      return fail("Each photo must be a JPG, PNG or WebP image under 10 MB.");
    }
  }

  const client = createAdminClient();
  const items: { path: string; token: string }[] = [];

  for (const f of files) {
    const path = `${p.id}/${randomUUID()}.${EXT[f.mime]}`;
    const { data, error } = await client.storage.from(PROPERTY_BUCKET).createSignedUploadUrl(path);

    if (error || !data) {
      console.error("createSignedUploadUrl failed:", error?.message);
      return fail("Could not prepare the photo upload. Please try again.");
    }

    items.push({ path, token: data.token });
  }

  return { ok: true, bucket: PROPERTY_BUCKET, items };
}

const adminCompressImage = async (file: File): Promise<File> => {
  const response = await fetch(file);
  const blob = await response.blob();
  return new File([blob], file.name, { type: file.type });
};