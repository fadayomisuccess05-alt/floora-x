import Link from "next/link";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { mediaCoverUrl } from "@/lib/properties/media";
import { DeleteListingButton } from "./DeleteListingButton";

function waiting(from: Date) {
  const hours = Math.floor((Date.now() - from.getTime()) / 3600000);
  if (hours < 1) return "less than an hour";
  if (hours < 48) return `${hours} h`;
  return `${Math.floor(hours / 24)} days`;
}

const STATUS: Record<string, { label: string; cls: string }> = {
  PENDING_REVIEW: { label: "Awaiting review", cls: "bg-amber/20 text-navy" },
  PUBLISHED: { label: "Live", cls: "bg-teal/15 text-teal" },
  REJECTED: { label: "Not approved", cls: "bg-red-100 text-red-700" },
  DRAFT: { label: "Draft", cls: "bg-navy/10 text-navy" },
  SUSPENDED: { label: "Suspended", cls: "bg-red-100 text-red-700" },
};

export default async function ListingQueue() {
  await requireUser(["ADMIN"]);

  const [pendingItems, allItems] = await Promise.all([
    db.property.findMany({
      where: { listingStatus: "PENDING_REVIEW" },
      orderBy: { createdAt: "asc" },
      take: 100,
      include: {
        category: { select: { name: true } },
        postedBy: { select: { fullName: true, accountType: true } },
        media: { where: { isCover: true }, take: 1 },
      },
    }),
    db.property.findMany({
      where: { listingStatus: { not: "PENDING_REVIEW" } },
      orderBy: { updatedAt: "desc" },
      take: 50,
      include: {
        category: { select: { name: true } },
        postedBy: { select: { fullName: true, accountType: true } },
        media: { where: { isCover: true }, take: 1 },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Listing approvals</h1>
          <p className="mt-2 text-ink/75">
            {pendingItems.length === 0 ? "Nothing is waiting for review." : `${pendingItems.length} waiting. Oldest first.`}
          </p>
        </div>
        <Link
          href="/dashboard/admin/listings/post"
          className="shrink-0 rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          + Post property
        </Link>
      </div>

      {pendingItems.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-navy">Pending Review</h2>
          {pendingItems.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/admin/listings/${p.id}`}
              className="flex gap-4 rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-teal"
            >
              {mediaCoverUrl(p.media[0]) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaCoverUrl(p.media[0])!} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="h-20 w-28 shrink-0 rounded-xl bg-mist" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-navy">{p.title}</p>
                <p className="text-sm text-ink/70">
                  {p.category.name} &middot; {p.city}, {p.state}
                </p>
                <p className="text-sm text-ink/70">
                  By {p.postedBy.fullName} ({p.postedBy.accountType.toLowerCase()}) &middot; waiting {waiting(p.createdAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {allItems.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-navy">Published & Other Listings</h2>
          {allItems.map((p) => {
            const s = STATUS[p.listingStatus] || { label: p.listingStatus, cls: "bg-navy/10 text-navy" };
            return (
              <div
                key={p.id}
                className="flex gap-4 rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-teal"
              >
                {mediaCoverUrl(p.media[0]) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaCoverUrl(p.media[0])!} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="h-20 w-28 shrink-0 rounded-xl bg-mist" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-bold text-navy">{p.title}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>
                      {s.label}
                    </span>
                  </div>
                  <p className="text-sm text-ink/70">
                    {p.category.name} &middot; {p.city}, {p.state}
                  </p>
                  <p className="text-sm text-ink/70">
                    By {p.postedBy.fullName} ({p.postedBy.accountType.toLowerCase()}) &middot; updated {waiting(p.updatedAt)}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                    {p.postedBy.accountType === "ADMIN" && (
                      <Link
                        href={`/dashboard/admin/listings/${p.id}/edit`}
                        className="text-xs font-semibold text-teal hover:underline"
                      >
                        Edit
                      </Link>
                    )}
                    <DeleteListingButton id={p.id} title={p.title} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}