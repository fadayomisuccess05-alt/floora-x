import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/server";
import { getActionCost } from "@/lib/points/wallet";
import { searchProperties, verifiedMap } from "@/lib/properties/queries";
import { NO_FILTERS } from "@/lib/professionals";
import { PropertyGrid } from "@/components/PropertyGrid";
import { VerifiedBadges } from "@/components/VerifiedBadges";
import { FollowButton } from "@/components/FollowButton";
import { SITE_URL } from "@/lib/site";
import { ProfessionalBreadcrumb } from "@/components/Breadcrumb";

async function loadAgency(id: string) {
  const a = await db.agency.findUnique({
    where: { id },
    include: { owner: { select: { id: true, accountStatus: true, createdAt: true } } },
  });
  return a && a.owner.accountStatus === "ACTIVE" ? a : null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const a = await loadAgency((await params).id);
  if (!a) return { title: "Agency not found" };
  const canonical = `${SITE_URL}/agencies/${a.id}`;
  return {
    title: `${a.name}, real estate agency`,
    alternates: { canonical },
    openGraph: { url: canonical },
  };
}

export default async function AgencyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agency = await loadAgency(id);
  if (!agency) notFound();

  const viewer = await getCurrentUser();
  const [badges, listings, follow, cost] = await Promise.all([
    verifiedMap([agency.owner.id]),
    searchProperties(NO_FILTERS, { agencyId: agency.id }, 24),
    viewer
      ? db.follow.findUnique({
          where: { followerId_targetType_targetId: { followerId: viewer.id, targetType: "AGENCY", targetId: agency.id } },
        })
      : null,
    getActionCost("FOLLOW_AGENCY"),
  ]);

  const b = badges.get(agency.owner.id);
  const place = [agency.city, agency.state].filter(Boolean).join(", ");
  const canFollow = viewer?.id !== agency.owner.id && viewer?.accountType !== "ADMIN";
  const site = agency.website && /^https?:\/\//i.test(agency.website) ? agency.website : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ProfessionalBreadcrumb type="agency" name={agency.name} location={place} />

      <div className="flex flex-wrap items-start gap-6 rounded-3xl border border-navy/10 bg-white p-6 md:p-8">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-navy text-3xl font-bold text-white">
          {agency.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-bold md:text-4xl">{agency.name}</h1>
          <p className="text-ink/70">Agency{place ? ` · ${place}` : ""}</p>
          <VerifiedBadges idChecked={b?.idChecked ?? false} addressVerified={b?.addressVerified ?? false} />
          {site && (
            <a href={site} target="_blank" rel="noopener noreferrer nofollow" className="text-sm font-semibold text-teal hover:underline">
              Visit website
            </a>
          )}
          <p className="text-xs text-ink/50">
            On Floora-X since {agency.createdAt.toLocaleDateString("en-NG", { month: "long", year: "numeric", timeZone: "Africa/Lagos" })}
          </p>
        </div>
        {canFollow && (
          <FollowButton
            targetType="AGENCY"
            targetId={agency.id}
            label="Follow"
            following={!!follow}
            loggedIn={!!viewer}
            cost={cost}
          />
        )}
      </div>

      {agency.description && (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6">
          <p className="whitespace-pre-line leading-relaxed text-ink/85">{agency.description}</p>
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Listings ({listings.total})</h2>
        <div className="mt-5">
          {listings.items.length === 0 ? (
            <p className="text-ink/70">No live listings right now.</p>
          ) : (
            <PropertyGrid items={listings.items} />
          )}
        </div>
      </section>
    </div>
  );
}