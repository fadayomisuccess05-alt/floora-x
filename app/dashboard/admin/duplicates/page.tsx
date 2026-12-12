import Link from "next/link";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { publicMediaUrl } from "@/lib/properties/media";
import { formatNaira } from "@/lib/properties/format";

export const metadata = {
  title: "Duplicate Photo Review - Admin",
  description: "Review property listings flagged for duplicate photos",
};

export default async function AdminDuplicatesPage() {
  await requireUser(["ADMIN"]);

  // Get properties with duplicate photo audit logs
  const duplicateLogs = await db.auditLog.findMany({
    where: {
      action: "DUPLICATE_PHOTOS_DETECTED",
      entityType: "Property",
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Get the associated properties
  const propertyIds = duplicateLogs.map((log) => log.entityId);
  const properties = await db.property.findMany({
    where: { id: { in: propertyIds } },
    include: {
      postedBy: { select: { fullName: true, email: true, accountType: true } },
      agency: { select: { name: true } },
      media: { where: { isCover: true }, take: 1 },
    },
  });

  const propertyMap = new Map(properties.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Duplicate Photo Review</h1>
        <p className="mt-2 text-ink/75">
          Listings flagged for potential duplicate photos. Review and take action.
        </p>
      </div>

      {duplicateLogs.length === 0 ? (
        <div className="rounded-2xl border border-navy/10 bg-white p-8 text-center text-ink/75">
          No duplicate photos detected.
        </div>
      ) : (
        <div className="space-y-4">
          {duplicateLogs.map((log) => {
            const property = propertyMap.get(log.entityId);
            if (!property) return null;

            const duplicates = (log.newValues as any)?.duplicates || [];
            const coverPhoto = property.media[0];

            return (
              <div key={log.id} className="rounded-2xl border border-navy/10 bg-white p-5">
                <div className="flex flex-wrap items-start gap-4">
                  {coverPhoto && (
                    <img
                      src={publicMediaUrl(coverPhoto.storageKey)}
                      alt={property.title}
                      className="h-24 w-32 rounded-xl object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <Link href={`/property/${property.id}`} target="_blank" className="font-bold text-navy hover:underline">
                      {property.title}
                    </Link>
                    <p className="mt-1 text-sm text-ink/70">
                      {property.state}, {property.city} &middot; {formatNaira(Number(property.priceNaira))} /{" "}
                      {property.pricePeriod}
                    </p>
                    <p className="mt-1 text-sm text-ink/60">
                      Posted by: {property.postedBy.fullName} ({property.postedBy.accountType})
                      {property.agency ? ` &middot; Agency: ${property.agency.name}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-amber/80">
                      Flagged: {new Date(log.createdAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="rounded-full bg-amber/10 px-3 py-1 text-sm font-semibold text-amber/80">
                      {duplicates.length} duplicate{duplicates.length !== 1 ? "s" : ""}
                    </span>
                    <Link
                      href={`/dashboard/admin/listings/${property.id}`}
                      className="text-sm font-semibold text-teal hover:underline"
                    >
                      Review Listing
                    </Link>
                  </div>
                </div>

                {duplicates.length > 0 && (
                  <details className="mt-4" open>
                    <summary className="cursor-pointer font-semibold text-navy text-sm">
                      Duplicate Details
                    </summary>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {duplicates.map((d: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-navy/10 p-3 text-xs">
                          <p className="font-medium text-navy">Match #{idx + 1}</p>
                          <p className="mt-1 text-ink/70 truncate" title={d.storageKey}>
                            New: {d.storageKey.split("/").pop()}
                          </p>
                          <p className="mt-1 text-ink/70 truncate" title={d.matchedWith}>
                            Existing: {d.matchedWith.split("/").pop()}
                          </p>
                          <p className="mt-1 text-ink/60">Similarity: {((256 - d.distance) / 256 * 100).toFixed(1)}%</p>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}