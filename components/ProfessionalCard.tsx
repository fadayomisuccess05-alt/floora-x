import Link from "next/link";
import { VerifiedBadges } from "./VerifiedBadges";
import type { ProCard } from "@/lib/professionals";

export function ProfessionalCard({ p }: { p: ProCard }) {
  return (
    <Link
      href={`/${p.kind === "agent" ? "agents" : "agencies"}/${p.id}`}
      className="flex gap-4 rounded-2xl border border-navy/10 bg-white p-5 transition hover:border-teal hover:shadow-lg"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-xl font-bold text-white">
        {p.name.trim().charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 space-y-1">
        <p className="truncate text-lg font-bold text-navy">{p.name}</p>
        <p className="text-sm text-ink/70">{p.kind === "agent" ? "Agent" : "Agency"}{p.place ? ` · ${p.place}` : ""}</p>
        <p className="text-sm font-semibold text-teal">
          {p.count} live {p.count === 1 ? "listing" : "listings"}
        </p>
        <VerifiedBadges idChecked={p.idChecked} addressVerified={p.addressVerified} />
      </div>
    </Link>
  );
}