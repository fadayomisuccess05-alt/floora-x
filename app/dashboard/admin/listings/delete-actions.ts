"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { createAdminClient, PROPERTY_BUCKET } from "@/lib/supabase/admin";

type Result = { ok: true } | { ok: false; error: string };

// Permanently delete a listing (admin only): its photos/videos in storage,
// its photo fingerprints, and the listing itself (media, favourites, enquiries,
// inspections and offers go with it).
export async function adminDeleteListing(id: string): Promise<Result> {
  const admin = await requireUser(["ADMIN"]);

  const p = await db.property.findUnique({
    where: { id },
    select: { id: true, title: true, listingStatus: true, postedById: true },
  });
  if (!p) return { ok: false, error: "Listing not found. It may already be deleted." };

  // Money records must never be lost, so a listing with Floora-Trust activity stays.
  const trustCount = await db.trustTransaction.count({ where: { propertyId: p.id } });
  if (trustCount > 0) {
    return {
      ok: false,
      error: "This listing has Floora-Trust transactions, so it can't be deleted. Suspend or archive it instead.",
    };
  }

  // Remove every file in the listing's storage folder (photos, videos, thumbnails)
  const storage = createAdminClient().storage.from(PROPERTY_BUCKET);
  for (let round = 0; round < 10; round++) {
    const { data: objects } = await storage.list(p.id, { limit: 100 });
    if (!objects || objects.length === 0) break;
    const { error } = await storage.remove(objects.map((o) => `${p.id}/${o.name}`));
    if (error) return { ok: false, error: "Could not remove the listing's files. Please try again." };
  }

  await db.$transaction([
    // Otherwise new uploads would be flagged as duplicates of photos that no longer exist
    db.photoFingerprint.deleteMany({ where: { propertyId: p.id } }),
    db.property.delete({ where: { id: p.id } }),
    db.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PROPERTY_DELETED_BY_ADMIN",
        entityType: "Property",
        entityId: p.id,
        previousValues: { status: p.listingStatus, title: p.title, postedById: p.postedById },
      },
    }),
  ]);

  revalidatePath("/dashboard/admin/listings");
  revalidatePath("/dashboard/properties");
  revalidatePath("/");
  revalidatePath("/search");
  return { ok: true };
}
