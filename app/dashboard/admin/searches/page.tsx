import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";

export default async function SearchIntelligencePage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string;
    to?: string;
    location?: string;
    category?: string;
    propertyType?: string;
    minPrice?: string;
    maxPrice?: string;
    transactionType?: string;
    noResults?: string;
    page?: string;
  }>;
}) {
  await requireUser(["ADMIN"]);

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const pageSize = 50;

  const where: Record<string, unknown> = {};

  if (sp.from) where.createdAt = { ...(where.createdAt as Record<string, unknown>), gte: new Date(sp.from) };
  if (sp.to) {
    const toDate = new Date(sp.to);
    toDate.setHours(23, 59, 59, 999);
    where.createdAt = { ...(where.createdAt as Record<string, unknown>), lte: toDate };
  }
  if (sp.location) where.location = { contains: sp.location, mode: "insensitive" };
  if (sp.category) where.category = sp.category;
  if (sp.propertyType) where.propertyType = sp.propertyType;
  if (sp.transactionType) where.transactionType = sp.transactionType;
  if (sp.minPrice) where.minPrice = { gte: BigInt(sp.minPrice) };
  if (sp.maxPrice) where.maxPrice = { lte: BigInt(sp.maxPrice) };
  if (sp.noResults === "true") where.hasResults = false;

  const [total, searches, stats] = await Promise.all([
    db.propertySearch.count({ where }),
    db.propertySearch.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    // Analytics aggregations
    Promise.all([
      // Most searched locations
      db.propertySearch.groupBy({
        by: ["location"],
        where: { location: { not: null } },
        _count: { _all: true },
      }),
      // Most requested categories
      db.propertySearch.groupBy({
        by: ["category"],
        where: { category: { not: null } },
        _count: { _all: true },
      }),
      // Most popular property types
      db.propertySearch.groupBy({
        by: ["propertyType"],
        where: { propertyType: { not: null } },
        _count: { _all: true },
      }),
      // Sale vs rent split
      db.propertySearch.groupBy({
        by: ["transactionType"],
        where: { transactionType: { not: null } },
        _count: { _all: true },
      }),
      // Average budget ranges
      db.propertySearch.aggregate({
        where: { minPrice: { not: null } },
        _avg: { minPrice: true },
        _min: { minPrice: true },
        _max: { minPrice: true },
      }),
      db.propertySearch.aggregate({
        where: { maxPrice: { not: null } },
        _avg: { maxPrice: true },
        _min: { maxPrice: true },
        _max: { maxPrice: true },
      }),
      // Bedroom configurations
      db.propertySearch.groupBy({
        by: ["bedrooms"],
        where: { bedrooms: { not: null } },
        _count: { _all: true },
      }),
      // Zero-result searches
      db.propertySearch.count({ where: { ...where, hasResults: false } }),
      // Recent searches for trend (last 30 days grouped by day)
      db.$queryRaw`
        SELECT DATE("createdAt") as date, COUNT(*) as count
        FROM "PropertySearch"
        WHERE "createdAt" >= NOW() - INTERVAL '30 days'
        GROUP BY DATE("createdAt")
        ORDER BY DATE("createdAt") DESC
      `,
    ]),
  ]);

  const [
    rawTopLocations,
    rawTopCategories,
    rawTopPropertyTypes,
    saleRentSplit,
    minBudgetStats,
    maxBudgetStats,
    rawTopBedrooms,
    zeroResultCount,
    dailyTrends,
  ] = stats;

  // Sort groupBy results by count descending, take top 10
  // (Prisma's PropertySearchCountOrderByAggregateInput has no _all field,
  //  so ordering by _count._all in orderBy is invalid — we sort here instead)
  const sortByCountDesc = <T,>(rows: Array<T & { _count: { _all: number } }>) =>
    [...rows].sort((a, b) => b._count._all - a._count._all).slice(0, 10);
  const topLocations = sortByCountDesc(rawTopLocations);
  const topCategories = sortByCountDesc(rawTopCategories);
  const topPropertyTypes = sortByCountDesc(rawTopPropertyTypes);
  const topBedrooms = sortByCountDesc(rawTopBedrooms);

  const formatNumber = (n: number | bigint | null) =>
    n ? Number(n).toLocaleString("en-NG") : "—";

  const formatNaira = (n: number | bigint | null) =>
    n ? `₦${Number(n).toLocaleString("en-NG")}` : "—";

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
        <h1 className="text-2xl font-bold md:text-3xl">Property Seeker Search Intelligence</h1>
        <p className="mt-2 max-w-2xl text-ink/75">
          Analyse what clients are searching for. Identify demand patterns, gaps, and opportunities.
        </p>
      </div>

      {/* Filters */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Filters</h2>
        <form method="get" className="space-y-4 rounded-2xl border border-navy/10 bg-white p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
            <input
              name="location"
              type="text"
              defaultValue={sp.location}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Location"
            />
            <input
              name="category"
              type="text"
              defaultValue={sp.category}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Category"
            />
            <input
              name="propertyType"
              type="text"
              defaultValue={sp.propertyType}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Property type"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              name="transactionType"
              defaultValue={sp.transactionType}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
            >
              <option value="">All transaction types</option>
              <option value="FOR_SALE">For Sale</option>
              <option value="FOR_RENT">For Rent</option>
              <option value="SHORT_TERM">Short Term</option>
              <option value="LEASE">Lease</option>
            </select>
            <input
              name="minPrice"
              type="number"
              defaultValue={sp.minPrice}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Min price"
            />
            <input
              name="maxPrice"
              type="number"
              defaultValue={sp.maxPrice}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy"
              placeholder="Max price"
            />
            <label className="flex items-center gap-2 text-sm text-navy">
              <input
                name="noResults"
                type="checkbox"
                defaultChecked={sp.noResults === "true"}
              />
              No results only
            </label>
            <button type="submit" className="rounded-full bg-amber px-6 py-2.5 text-sm font-bold text-navy">
              Apply
            </button>
          </div>

          <div className="flex items-center gap-3">
            <a href="?" className="rounded-full border border-navy/15 px-4 py-2 text-sm font-semibold text-navy">
              Clear filters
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

      {/* Key Metrics */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Key metrics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Total searches</p>
            <p className="mt-1 text-3xl font-bold text-navy">{formatNumber(total)}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Zero-result searches</p>
            <p className="mt-1 text-3xl font-bold text-red-600">{formatNumber(zeroResultCount)}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Zero-result rate</p>
            <p className="mt-1 text-3xl font-bold text-red-600">
              {total > 0 ? `${((Number(zeroResultCount) / total) * 100).toFixed(1)}%` : "0%"}
            </p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Avg min budget</p>
            <p className="mt-1 text-3xl font-bold text-teal">{formatNaira(minBudgetStats._avg.minPrice)}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Avg max budget</p>
            <p className="mt-1 text-3xl font-bold text-teal">{formatNaira(maxBudgetStats._avg.maxPrice)}</p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-ink/70">Unique locations</p>
            <p className="mt-1 text-3xl font-bold text-navy">{topLocations.length}</p>
          </div>
        </div>
      </section>

      {/* Analytics Cards */}
      <section className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Locations */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Most searched locations</h3>
            <div className="mt-3 space-y-2">
              {topLocations.length === 0 ? (
                <p className="text-sm text-ink/70">No data</p>
              ) : (
                topLocations.map((l, i) => (
                  <div key={l.location} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-bold text-navy">
                        #{i + 1}
                      </span>
                      <span className="font-medium text-navy">{l.location}</span>
                    </span>
                    <span className="text-sm text-ink/70">{l._count._all} searches</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Categories */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Most requested categories</h3>
            <div className="mt-3 space-y-2">
              {topCategories.length === 0 ? (
                <p className="text-sm text-ink/70">No data</p>
              ) : (
                topCategories.map((c, i) => (
                  <div key={c.category} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-bold text-navy">
                        #{i + 1}
                      </span>
                      <span className="font-medium text-navy">{c.category}</span>
                    </span>
                    <span className="text-sm text-ink/70">{c._count._all} searches</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Property Types */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Popular property types</h3>
            <div className="mt-3 space-y-2">
              {topPropertyTypes.length === 0 ? (
                <p className="text-sm text-ink/70">No data</p>
              ) : (
                topPropertyTypes.map((t, i) => (
                  <div key={t.propertyType} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-bold text-navy">
                        #{i + 1}
                      </span>
                      <span className="font-medium text-navy">{t.propertyType}</span>
                    </span>
                    <span className="text-sm text-ink/70">{t._count._all} searches</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sale vs Rent */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Sale vs Rent preference</h3>
            <div className="mt-3 space-y-2">
              {saleRentSplit.length === 0 ? (
                <p className="text-sm text-ink/70">No data</p>
              ) : (
                saleRentSplit.map((s) => (
                  <div key={s.transactionType} className="flex items-center justify-between gap-3">
                    <span className="font-medium text-navy">{s.transactionType}</span>
                    <span className="text-sm text-ink/70">{s._count._all} searches</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Budget Ranges */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Budget ranges</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="grid grid-cols-4 gap-2">
                <div><span className="text-ink/60">Min avg</span><br /><span className="font-semibold text-teal">{formatNaira(minBudgetStats._avg.minPrice)}</span></div>
                <div><span className="text-ink/60">Min range</span><br /><span className="font-semibold text-teal">{formatNaira(minBudgetStats._min.minPrice)} – {formatNaira(minBudgetStats._max.minPrice)}</span></div>
                <div><span className="text-ink/60">Max avg</span><br /><span className="font-semibold text-teal">{formatNaira(maxBudgetStats._avg.maxPrice)}</span></div>
                <div><span className="text-ink/60">Max range</span><br /><span className="font-semibold text-teal">{formatNaira(maxBudgetStats._min.maxPrice)} – {formatNaira(maxBudgetStats._max.maxPrice)}</span></div>
              </div>
            </div>
          </div>

          {/* Bedroom Configs */}
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Bedroom configurations</h3>
            <div className="mt-3 space-y-2">
              {topBedrooms.length === 0 ? (
                <p className="text-sm text-ink/70">No data</p>
              ) : (
                topBedrooms.map((b) => (
                  <div key={b.bedrooms} className="flex items-center justify-between gap-3">
                    <span className="font-medium text-navy">{b.bedrooms} bed{(b.bedrooms ?? 0) > 1 ? "s" : ""}</span>
                    <span className="text-sm text-ink/70">{b._count._all} searches</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Daily Trends */}
          <div className="lg:col-span-2 rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="text-lg font-bold text-navy">Search trends (last 30 days)</h3>
            <div className="mt-3 h-64">
              <canvas id="trendsChart"></canvas>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Searches Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent searches ({total} total)</h2>
        {searches.length === 0 ? (
          <p className="text-sm text-ink/70">No searches match the current filters.</p>
        ) : (
          <div className="rounded-2xl border border-navy/10 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy/5">
                  <th className="text-left px-4 py-3 font-semibold text-navy">Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Keyword</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Location</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Category</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Type</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Budget</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Beds</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Tx Type</th>
                  <th className="text-left px-4 py-3 font-semibold text-navy">Results</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10">
                {searches.map((s) => (
                  <tr key={s.id} className="hover:bg-navy/5">
                    <td className="px-4 py-2 text-ink/70">
                      {s.createdAt.toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        timeZone: "Africa/Lagos",
                      })}
                    </td>
                    <td className="px-4 py-2 text-navy font-medium">{s.keyword ?? "—"}</td>
                    <td className="px-4 py-2 text-ink/70">{s.location ?? "—"}</td>
                    <td className="px-4 py-2 text-ink/70">{s.category ?? "—"}</td>
                    <td className="px-4 py-2 text-ink/70">{s.propertyType ?? "—"}</td>
                    <td className="px-4 py-2 text-ink/70">
                      {s.minPrice ? `₦${Number(s.minPrice).toLocaleString()}` : "—"} –
                      {s.maxPrice ? `₦${Number(s.maxPrice).toLocaleString()}` : "—"}
                    </td>
                    <td className="px-4 py-2 text-ink/70">{s.bedrooms ? `${s.bedrooms}+` : "—"}</td>
                    <td className="px-4 py-2 text-ink/70">{s.transactionType ?? "—"}</td>
                    <td className="px-4 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        s.hasResults ? "bg-teal/15 text-teal" : "bg-red/15 text-red-600"
                      }`}>
                        {s.hasResults ? `${s.matchCount} found` : "No matches"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > pageSize && (
          <div className="flex items-center justify-center gap-3 mt-4">
            {page > 1 && (
              <a href={buildHref({ page: String(page - 1) })} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
                &larr; Previous
              </a>
            )}
            <span className="text-sm text-ink/70">Page {page} of {Math.ceil(total / pageSize)}</span>
            {page < Math.ceil(total / pageSize) && (
              <a href={buildHref({ page: String(page + 1) })} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
                Next &rarr;
              </a>
            )}
          </div>
        )}
      </section>

      {/* Chart.js */}
      <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js" integrity="sha384-8Qe5Uvl0PCmQe9A/VwCtvpfe+ij89vnVWoyk2Uu6GdgqJZC5x7O8XOjOyzJtY" crossOrigin="anonymous" />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const ctx = document.getElementById('trendsChart');
              if (!ctx) return;
              const data = ${JSON.stringify(
                (dailyTrends as Array<{ date: string; count: bigint }>).reverse().map(d => ({
                  date: d.date,
                  count: Number(d.count)
                }))
              )};
              new Chart(ctx, {
                type: 'line',
                data: {
                  labels: data.map(d => d.date),
                  datasets: [{
                    label: 'Searches',
                    data: data.map(d => d.count),
                    borderColor: '#0f4c75',
                    backgroundColor: 'rgba(15, 76, 117, 0.1)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: 3,
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { maxTicksLimit: 10 } },
                    y: { beginAtZero: true }
                  }
                }
              });
            })();
          `,
        }}
      />
    </div>
  );
}
