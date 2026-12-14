import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";

export default async function PromotionsPage() {
  await requireUser(["ADMIN"]);

  // Get stats
  const [totalAgents, promoAwarded, stats, recent] = await Promise.all([
    db.user.count({ where: { accountType: "AGENT" } }),
    db.user.count({
      where: { accountType: "AGENT", promoStatus: "AWARDED" },
    }),
    db.user.groupBy({
      by: ["promoStatus"],
      where: { accountType: "AGENT" },
      _count: { _all: true },
    }),
    db.user.findMany({
      where: { accountType: "AGENT", promoStatus: "AWARDED" },
      orderBy: { promoAwardedAt: "desc" },
      take: 20,
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true,
        promoAwardedAt: true,
        promoEligibleAt: true,
        promoMonths: true,
        promoStatus: true,
        agentProfile: { select: { yearsExperience: true, specialisations: true } },
      },
    }),
  ]);

  const promoRemaining = Math.max(0, 50 - promoAwarded);
  const statusMap = Object.fromEntries(
    stats.map((s) => [s.promoStatus, s._count._all])
  );

  const formatDate = (d: Date | null) =>
    d ? d.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "—";

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Agent Promotional Subscriptions</h1>
        <p className="mt-2 max-w-2xl text-ink/75">
          First 50 agents receive 3 months free premium. Track eligibility, awards, and remaining slots.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Overview</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Total agents</p>
            <p className="mt-1 text-3xl font-bold text-navy">{totalAgents}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Promo awarded</p>
            <p className="mt-1 text-3xl font-bold text-teal">{promoAwarded} / 50</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Remaining slots</p>
            <p className="mt-1 text-3xl font-bold text-amber">{promoRemaining}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Promo duration</p>
            <p className="mt-1 text-3xl font-bold text-navy">3 months</p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Status breakdown</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { key: "NOT_ELIGIBLE", label: "Not eligible", color: "text-navy" },
            { key: "AWARDED", label: "Awarded", color: "text-teal" },
            { key: "EXPIRED", label: "Expired", color: "text-amber" },
          ].map(({ key, label, color }) => (
            <div key={key} className="rounded-2xl border border-navy/10 bg-white p-4">
              <p className="text-sm text-ink/70">{label}</p>
              <p className={`mt-1 text-2xl font-bold ${color}`}>{statusMap[key] ?? 0}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent awards</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-ink/70">No agents have received the promotion yet.</p>
        ) : (
          <div className="rounded-2xl border border-navy/10 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy/5">
                  <th className="text-left px-4 py-3 font-semibold text-navy">Agent</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Email</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Joined</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Awarded</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Months</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10">
                {recent.map((a) => (
                  <tr key={a.id} className="hover:bg-navy/5">
                    <td className="px-4 py-3 font-medium text-navy">{a.fullName}</td>
                    <td className="px-4 py-3 text-ink/70">{a.email}</td>
                    <td className="px-4 py-3 text-ink/70">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3 text-ink/70">{formatDate(a.promoAwardedAt)}</td>
                    <td className="px-4 py-3 text-ink/70">{a.promoMonths}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        a.promoStatus === "AWARDED" ? "bg-teal/15 text-teal" :
                        a.promoStatus === "EXPIRED" ? "bg-amber/15 text-amber" :
                        "bg-navy/10 text-navy"
                      }`}>
                        {a.promoStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Actions</h2>
        <p className="text-sm text-ink/70 mb-4">
          The promotion is automatically awarded to the first 50 agents upon registration.
          Use the API endpoint <code className="bg-navy/5 px-2 py-0.5 rounded font-mono text-sm">POST /api/admin/promotions/award</code>
          to manually award or check eligibility for a specific agent (admin only).
        </p>
      </section>
    </div>
  );
}
