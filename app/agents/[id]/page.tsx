import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/server";
import { getActionCost } from "@/lib/points/wallet";
import { searchProperties, verifiedMap } from "@/lib/properties/queries";
import { NO_FILTERS, UUID_RE } from "@/lib/professionals";
import { PropertyGrid } from "@/components/PropertyGrid";
import { VerifiedBadges } from "@/components/VerifiedBadges";
import { FollowButton } from "@/components/FollowButton";
import { SITE_URL } from "@/lib/site";
import { ProfessionalBreadcrumb } from "@/components/Breadcrumb";

async function loadAgent(id: string) {
  if (!UUID_RE.test(id)) return null;
  return db.user.findFirst({
    where: { id, accountType: "AGENT", accountStatus: "ACTIVE" },
    select: { id: true, fullName: true, city: true, state: true, createdAt: true, agentProfile: true },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const a = await loadAgent((await params).id);
  if (!a) return { title: "Agent not found" };
  const canonical = `${SITE_URL}/agents/${a.id}`;
  return {
    title: `${a.fullName}, real estate agent`,
    alternates: { canonical },
    openGraph: { url: canonical },
  };
}

export default async function AgentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = await loadAgent(id);
  if (!agent) notFound();

  const viewer = await getCurrentUser();
  const [badges, listings, follow, cost] = await Promise.all([
    verifiedMap([agent.id]),
    searchProperties(NO_FILTERS, { postedById: agent.id }, 24),
    viewer
      ? db.follow.findUnique({
          where: { followerId_targetType_targetId: { followerId: viewer.id, targetType: "AGENT", targetId: agent.id } },
        })
      : null,
    getActionCost("FOLLOW_AGENT"),
  ]);

  const b = badges.get(agent.id);
  const p = agent.agentProfile;
  const place = [agent.city, agent.state].filter(Boolean).join(", ");
  const canFollow = viewer?.id !== agent.id && viewer?.accountType !== "ADMIN";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ProfessionalBreadcrumb type="agent" name={agent.fullName} location={place} />

      <div className="flex flex-wrap items-start gap-6 rounded-3xl border border-navy/10 bg-white p-6 md:p-8">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-navy text-3xl font-bold text-white">
          {agent.fullName.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-bold md:text-4xl">{agent.fullName}</h1>
          <p className="text-ink/70">
            Agent{place ? ` · ${place}` : ""}
            {p?.yearsExperience ? ` · ${p.yearsExperience} ${p.yearsExperience === 1 ? "year" : "years"} of experience` : ""}
          </p>
          <VerifiedBadges idChecked={b?.idChecked ?? false} addressVerified={b?.addressVerified ?? false} />
          <p className="text-xs text-ink/50">
            On Floora-X since {agent.createdAt.toLocaleDateString("en-NG", { month: "long", year: "numeric", timeZone: "Africa/Lagos" })}
          </p>
        </div>
        {canFollow && (
          <FollowButton
            targetType="AGENT"
            targetId={agent.id}
            label="Follow"
            following={!!follow}
            loggedIn={!!viewer}
            cost={cost}
          />
        )}
      </div>

      {(p?.biography || (p && p.specialisations.length > 0) || (p && p.operatingCities.length > 0)) && (
        <div className="mt-6 space-y-4 rounded-2xl border border-navy/10 bg-white p-6">
          {p?.biography && <p className="whitespace-pre-line leading-relaxed text-ink/85">{p.biography}</p>}
          {p && p.specialisations.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-navy">Specialises in</p>
              <ul className="flex flex-wrap gap-2">
                {p.specialisations.map((s) => (
                  <li key={s} className="rounded-full border border-navy/15 px-3 py-1 text-sm text-navy">{s}</li>
                ))}
              </ul>
            </div>
          )}
          {p && p.operatingCities.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-navy">Works in</p>
              <ul className="flex flex-wrap gap-2">
                {p.operatingCities.map((c) => (
                  <li key={c} className="rounded-full bg-mist px-3 py-1 text-sm text-navy">{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">
          Listings ({listings.total})
        </h2>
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