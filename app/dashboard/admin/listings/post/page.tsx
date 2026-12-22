import Link from "next/link";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getLimits } from "@/lib/entitlements";
import { uploadCap } from "@/lib/properties/schema";
import { AdminPropertyForm } from "./AdminPropertyForm";
import { LogoMark } from "@/components/Logo";

export default async function AdminPostPropertyPage() {
  const admin = await requireUser(["ADMIN"]);

  const [categories, amenities, limits] = await Promise.all([
    db.propertyCategory.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.amenity.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    getLimits(admin.id),
  ]);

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
        <h1 className="text-2xl font-bold md:text-3xl">Post property for user</h1>
      </div>
      <p className="mt-2 text-ink/75">
        Create a new property listing. Admin-created listings will be published immediately.
      </p>
      <AdminPropertyForm
        categories={categories.map((c) => ({ id: c.id, name: c.name, group: c.categoryGroup, hasRooms: c.hasRooms }))}
        amenities={amenities.map((a) => ({ id: a.id, name: a.name }))}
        maxPhotos={uploadCap(limits.maxPhotosPerListing)}
      />
    </div>
  );
}
