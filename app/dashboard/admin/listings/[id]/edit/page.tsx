import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getLimits } from "@/lib/entitlements";
import { uploadCap } from "@/lib/properties/schema";
import { publicMediaUrl } from "@/lib/properties/media";
import { AdminPropertyForm } from "../../post/AdminPropertyForm";

export default async function AdminEditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["ADMIN"]);
  const { id } = await params;

  const p = await db.property.findUnique({
    where: { id },
    include: {
      amenities: { select: { id: true } },
      media: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!p) notFound();

  const [categories, amenities, limits] = await Promise.all([
    db.propertyCategory.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.amenity.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    getLimits(p.postedById),
  ]);

  const charges = Array.isArray(p.additionalCharges)
    ? (p.additionalCharges as { label: string; amount: number }[]).map((c) => ({
        label: String(c.label),
        amount: String(c.amount),
      }))
    : [];

  const existingMedia = p.media.map((m: any) => ({
    id: m.id,
    url: publicMediaUrl(m.storageKey),
    kind: (m.kind === "VIDEO" ? "VIDEO" : "IMAGE") as "IMAGE" | "VIDEO",
    duration: m.duration ?? undefined,
    thumbnail: m.thumbnail ?? undefined,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/listings" className="flex items-center gap-2 text-sm font-semibold text-teal hover:text-teal/80 transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back to listings
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold md:text-3xl">Edit property (admin)</h1>
      </div>
      <p className="mt-2 text-ink/75">
        Admin edits are published immediately. Changes do not require re-approval.
      </p>
      <AdminPropertyForm
        categories={categories.map((c) => ({ id: c.id, name: c.name, group: c.categoryGroup, hasRooms: c.hasRooms }))}
        amenities={amenities.map((a) => ({ id: a.id, name: a.name }))}
        maxPhotos={uploadCap(limits.maxPhotosPerListing)}
        initial={{
          title: p.title,
          description: p.description,
          categoryId: p.categoryId,
          transactionType: p.transactionType,
          state: p.state,
          lga: p.lga ?? "",
          city: p.city,
          neighbourhood: p.neighbourhood ?? "",
          streetAddress: p.streetAddress ?? "",
          hideExactAddress: p.hideExactAddress,
          bedrooms: p.bedrooms?.toString() ?? "",
          bathrooms: p.bathrooms?.toString() ?? "",
          toilets: p.toilets?.toString() ?? "",
          parkingSpaces: p.parkingSpaces?.toString() ?? "",
          sizeSqm: p.sizeSqm?.toString() ?? "",
          furnishing: p.furnishing ?? "",
          yearBuilt: p.yearBuilt?.toString() ?? "",
          price: String(Number(p.priceNaira)),
          pricePeriod: p.pricePeriod,
          negotiable: p.negotiable,
          additionalCharges: charges,
          amenityIds: p.amenities.map((a) => a.id),
        }}
        existingPhotos={existingMedia}
        propertyId={p.id}
        mode="admin-edit"
      />
    </div>
  );
}