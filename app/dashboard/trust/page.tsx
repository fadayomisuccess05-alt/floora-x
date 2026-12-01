import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatNaira } from "@/lib/properties/format";
import { getProvider } from "@/lib/trust/provider";
import { TestModeBanner } from "@/components/TestModeBanner";

export const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  AWAITING_AGREEMENT: { label: "Awaiting agreement", cls: "bg-amber/20 text-navy" },
  AWAITING_PAYMENT: { label: "Awaiting payment", cls: "bg-amber/20 text-navy" },
  FUNDED: { label: "Funds held", cls: "bg-teal/15 text-teal" },
  DISPUTED: { label: "Disputed", cls: "bg-red-100 text-red-700" },
  COMPLETED: { label: "Completed", cls: "bg-teal/15 text-teal" },
  REFUNDED: { label: "Refunded", cls: "bg-navy/10 text-navy" },
  CANCELLED: { label: "Cancelled", cls: "bg-navy/10 text-navy" },
  EXPIRED: { label: "Expired", cls: "bg-navy/10 text-navy" },
};

export default async function TrustListPage() {
  const user = await requireUser();
  const rows = await db.trustTransaction.findMany({
    where: { OR: [{ clientId: user.id }, { payeeId: user.id }] },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  function hint(t: (typeof rows)[number]) {
    const mine = t.clientId === user.id;
    if (t.status === "AWAITING_AGREEMENT") {
      return (mine ? t.clientAcceptedAt : t.payeeAcceptedAt) ? "Waiting for the other person to accept" : "Your acceptance is needed";
    }
    if (t.status === "AWAITING_PAYMENT") return mine ? "Payment is needed from you" : "Waiting for the client to pay";
    return "";
  }

  return (
    <div className="space-y-6">
      {getProvider().isTest && <TestModeBanner />}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Floora-Trust</h1>
        <p className="mt-2 max-w-2xl text-ink/75">
          Protected transactions. The money is held by a licensed partner and released only when the agreed conditions
          are met. To start one, accept an offer first, then choose <strong>Start a protected transaction</strong> on
          the Offers page.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-navy/10 bg-white p-8 text-center text-ink/75">
          No protected transactions yet.{" "}
          <Link href="/dashboard/offers" className="font-semibold text-teal hover:underline">Go to offers</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((t) => {
            const s = STATUS_LABEL[t.status];
            const h = hint(t);
            return (
              <Link key={t.id} href={`/dashboard/trust/${t.id}`} className="block rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-teal">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-navy">{t.propertyTitle}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="mt-1 text-sm text-ink/70">
                  {t.reference} &middot; {t.clientId === user.id ? "You pay" : "You receive"}{" "}
                  {formatNaira(Number(t.clientId === user.id ? t.clientPays : t.payoutAmount))}
                </p>
                {h && <p className="mt-1 text-sm font-semibold text-teal">{h}</p>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}