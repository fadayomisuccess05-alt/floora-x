import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  await requireUser(["ADMIN"]);

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const pageSize = 25;

  // Build where clause for agents (referrers)
  const agentWhere: Record<string, unknown> = { accountType: "AGENT" };
  if (sp.q) {
    agentWhere.OR = [
      { fullName: { contains: sp.q, mode: "insensitive" } },
      { email: { contains: sp.q, mode: "insensitive" } },
    ];
  }

  // Get all agents with their referral data
  const [totalAgents, agents] = await Promise.all([
    db.user.count({ where: agentWhere }),
    db.user.findMany({
      where: agentWhere,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        fullName: true,
        email: true,
        profilePicture: true,
        createdAt: true,
        referralsMade: {
          select: {
            id: true,
            type: true,
            status: true,
            referredId: true,
            rewardAmount: true,
            createdAt: true,
            referred: { select: { fullName: true, accountType: true } },
          },
        },
        adminReferralProgress: {
          select: {
            agentsVerified: true,
            clientsVerified: true,
            profileVerified: true,
          },
        },
      },
    }),
  ]);

  // Compute aggregated stats for all agents (not just current page)
  const allAgentsWithReferrals = await db.user.findMany({
    where: { accountType: "AGENT" },
    select: {
      id: true,
      fullName: true,
      email: true,
      profilePicture: true,
      createdAt: true,
      referralsMade: {
        select: {
          status: true,
          type: true,
          rewardAmount: true,
          referred: { select: { accountType: true } },
        },
      },
    },
  });

  // Overall stats
  const totalReferrals = allAgentsWithReferrals.reduce((sum, a) => sum + a.referralsMade.length, 0);
  const successfulReferrals = allAgentsWithReferrals.reduce(
    (sum, a) => sum + a.referralsMade.filter((r) => r.status === "QUALIFIED" || r.status === "REWARDED").length,
    0
  );
  const pendingReferrals = allAgentsWithReferrals.reduce(
    (sum, a) => sum + a.referralsMade.filter((r) => r.status === "PENDING" || r.status === "REGISTERED" || r.status === "VERIFIED").length,
    0
  );
  const totalRewards = allAgentsWithReferrals.reduce(
    (sum, a) => sum + a.referralsMade.filter((r) => r.rewardAmount).reduce((s, r) => s + (r.rewardAmount ?? 0), 0),
    0
  );

  const agentTypeBreakdown = allAgentsWithReferrals.reduce(
    (acc, a) => {
      a.referralsMade.forEach((r) => {
        if (r.referred?.accountType) {
          acc[r.referred.accountType] = (acc[r.referred.accountType] || 0) + 1;
        }
      });
      return acc;
    },
    {} as Record<string, number>
  );

  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

  const formatNaira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

  // For individual agent stats
  const agentStats = agents.map((agent) => {
    const referrals = agent.referralsMade;
    const total = referrals.length;
    const successful = referrals.filter((r) => r.status === "QUALIFIED" || r.status === "REWARDED").length;
    const pending = referrals.filter((r) => r.status === "PENDING" || r.status === "REGISTERED" || r.status === "VERIFIED").length;
    const rejected = referrals.filter((r) => r.status !== "QUALIFIED" && r.status !== "REWARDED" && r.status !== "PENDING" && r.status !== "REGISTERED" && r.status !== "VERIFIED").length;
    const rewardsEarned = referrals.filter((r) => r.rewardAmount).reduce((s, r) => s + (r.rewardAmount ?? 0), 0);
    const agentReferrals = referrals.filter((r) => r.referred?.accountType === "AGENT" && (r.status === "QUALIFIED" || r.status === "REWARDED")).length;
    const agencyReferrals = referrals.filter((r) => r.referred?.accountType === "AGENCY" && (r.status === "QUALIFIED" || r.status === "REWARDED")).length;
    const clientReferrals = referrals.filter((r) => r.referred?.accountType === "CLIENT" && (r.status === "QUALIFIED" || r.status === "REWARDED")).length;

    return {
      ...agent,
      stats: {
        total,
        successful,
        pending,
        rejected,
        rewardsEarned,
        agentReferrals,
        agencyReferrals,
        clientReferrals,
        conversionRate: total > 0 ? ((successful / total) * 100).toFixed(1) : "0",
      },
    };
  });

  // Sort by most successful referrals
  agentStats.sort((a, b) => b.stats.successful - a.stats.successful);

  const buildHref = (overrides: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ ...sp, ...overrides }).forEach(([k, v]) => {
      if (v !== undefined && v !== "") p.set(k, v);
    });
    return p.toString() ? `?${p.toString()}` : "?";
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Agent Referral Management</h1>
        <p className="mt-2 max-w-2xl text-ink/75">
          Monitor referral performance, track conversions, manage rewards, and export reports.
        </p>
      </div>

      {/* Overall Stats */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Total agents</p>
            <p className="mt-1 text-3xl font-bold text-navy">{totalAgents}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Total referrals</p>
            <p className="mt-1 text-3xl font-bold text-navy">{totalReferrals}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Successful</p>
            <p className="mt-1 text-3xl font-bold text-teal">{successfulReferrals}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Pending</p>
            <p className="mt-1 text-3xl font-bold text-amber">{pendingReferrals}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Rewards issued</p>
            <p className="mt-1 text-3xl font-bold text-purple">{formatNaira(totalRewards)}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Agent referrals</p>
            <p className="mt-1 text-3xl font-bold text-navy">{agentTypeBreakdown.AGENT || 0}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Client referrals</p>
            <p className="mt-1 text-3xl font-bold text-navy">{agentTypeBreakdown.CLIENT || 0}</p>
          </div>
        </div>
      </section>

      {/* Referral Type Breakdown */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Referral type breakdown</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { key: "AGENT", label: "Agent referrals", color: "text-teal" },
            { key: "CLIENT", label: "Client referrals", color: "text-blue" },
            { key: "AGENCY", label: "Agency referrals", color: "text-purple" },
            { key: "LANDLORD", label: "Landlord referrals", color: "text-amber" },
          ].map(({ key, label, color }) => (
            <div key={key} className="rounded-2xl border border-navy/10 bg-white p-4">
              <p className="text-sm text-ink/70">{label}</p>
              <p className={`mt-1 text-2xl font-bold ${color}`}>{agentTypeBreakdown[key] || 0}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filters */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Filters</h2>
        <form method="get" className="space-y-3 rounded-2xl border border-navy/10 bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              name="q"
              type="text"
              defaultValue={sp.q}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Search by name or email"
            />
            <select
              name="status"
              defaultValue={sp.status}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
            >
              <option value="">All statuses</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="REWARDED">Rewarded</option>
              <option value="PENDING">Pending</option>
              <option value="REGISTERED">Registered</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <input
              name="from"
              type="date"
              defaultValue={sp.from}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="From date"
            />
            <input
              name="to"
              type="date"
              defaultValue={sp.to}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="To date"
            />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="rounded-full bg-amber px-6 py-2.5 text-sm font-bold text-navy">
              Apply
            </button>
            <a href="?" className="rounded-full border border-navy/15 px-4 py-2 text-sm font-semibold text-navy">
              Clear
            </a>
            <a
              href={buildHref({ page: "1" })}
              className="rounded-full bg-navy px-4 py-2 text-sm font-bold text-white"
            >
              Export CSV
            </a>
          </div>
        </form>
      </section>

      {/* Agent Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Agents ({agentStats.length} shown)</h2>
        {agentStats.length === 0 ? (
          <p className="text-sm text-ink/70">No agents found.</p>
        ) : (
          <div className="rounded-2xl border border-navy/10 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy/5">
                  <th className="text-left px-4 py-3 font-semibold text-navy">Agent</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Referral Code</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Total</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Successful</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Agents</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Clients</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Agencies</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Pending</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Conv. Rate</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Rewards</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10">
                {agentStats.map((agent) => (
                  <tr key={agent.id} className="hover:bg-navy/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {agent.profilePicture ? (
                          <img
                            src={agent.profilePicture}
                            alt=""
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-navy flex items-center justify-center text-white font-bold">
                            {agent.fullName.trim().charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-navy">{agent.fullName}</p>
                          <p className="text-xs text-ink/60">{agent.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/70 font-mono text-xs">
                      {agent.referralsMade[0]?.referredId ? "REF-" + agent.id.slice(0, 8).toUpperCase() : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-navy">{agent.stats.total}</td>
                    <td className="px-4 py-3 font-medium text-teal">{agent.stats.successful}</td>
                    <td className="px-4 py-3 text-ink/70">{agent.stats.agentReferrals}</td>
                    <td className="px-4 py-3 text-ink/70">{agent.stats.clientReferrals}</td>
                    <td className="px-4 py-3 text-ink/70">{agent.stats.agencyReferrals}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        agent.stats.pending > 0 ? "bg-amber/15 text-amber" : "bg-teal/15 text-teal"
                      }`}>
                        {agent.stats.pending}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-navy">{agent.stats.conversionRate}%</td>
                    <td className="px-4 py-3 font-medium text-purple">{formatNaira(agent.stats.rewardsEarned)}</td>
                    <td className="px-4 py-3 text-ink/70">{formatDate(agent.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalAgents > pageSize && (
          <div className="flex items-center justify-center gap-3 mt-4">
            {page > 1 && (
              <a href={buildHref({ page: String(page - 1) })} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
                &larr; Previous
              </a>
            )}
            <span className="text-sm text-ink/70">Page {page} of {Math.ceil(totalAgents / pageSize)}</span>
            {page < Math.ceil(totalAgents / pageSize) && (
              <a href={buildHref({ page: String(page + 1) })} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
                Next &rarr;
              </a>
            )}
          </div>
        )}
      </section>

      {/* Top Performing Agents */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Top performing agents</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {agentStats
            .filter((a) => a.stats.successful > 0)
            .slice(0, 6)
            .map((agent, i) => (
              <div key={agent.id} className="rounded-2xl border border-navy/10 bg-white p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-navy">
                    #{i + 1}
                  </span>
                  <p className="font-bold text-navy">{agent.fullName}</p>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink/70">Successful referrals</span>
                    <span className="font-semibold text-teal">{agent.stats.successful}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/70">Conversion rate</span>
                    <span className="font-semibold text-navy">{agent.stats.conversionRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/70">Rewards earned</span>
                    <span className="font-semibold text-purple">{formatNaira(agent.stats.rewardsEarned)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/70">Agents / Clients</span>
                    <span className="font-semibold text-navy">
                      {agent.stats.agentReferrals} / {agent.stats.clientReferrals}
                    </span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
