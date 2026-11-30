import Link from "next/link";
import { ProfessionalCard } from "./ProfessionalCard";
import type { ProCard } from "@/lib/professionals";

export function DirectoryView({
  title,
  intro,
  basePath,
  q,
  page,
  data,
}: {
  title: string;
  intro: string;
  basePath: string;
  q: string;
  page: number;
  data: { items: ProCard[]; total: number; pages: number };
}) {
  const href = (n: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-ink/75">{intro}</p>

      <form action={basePath} method="get" className="mt-8 flex flex-wrap gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name or location"
          aria-label="Search"
          className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-4 py-3 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30"
        />
        <button className="rounded-full bg-amber px-6 py-3 text-sm font-bold text-navy">Search</button>
        {q && (
          <Link href={basePath} className="rounded-full border border-navy/15 px-6 py-3 text-sm font-semibold text-navy">
            Clear
          </Link>
        )}
      </form>

      <p className="mt-6 text-sm text-ink/70">
        {data.total === 0 ? "Nothing found." : `${data.total} ${data.total === 1 ? "result" : "results"}`}
      </p>

      {data.items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-navy/10 bg-white p-8 text-center text-ink/75">
          Nobody matches yet. Professionals appear here once they have a live listing.
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProfessionalCard key={p.id} p={p} />
          ))}
        </div>
      )}

      {data.pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pages">
          {page > 1 && (
            <Link href={href(page - 1)} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
              &larr; Previous
            </Link>
          )}
          <span className="text-sm text-ink/70">Page {page} of {data.pages}</span>
          {page < data.pages && (
            <Link href={href(page + 1)} className="rounded-full border border-navy/15 px-5 py-2 text-sm font-semibold text-navy">
              Next &rarr;
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}