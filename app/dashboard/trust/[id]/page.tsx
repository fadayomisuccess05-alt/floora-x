import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { fmtLagos } from "@/lib/inspections/time";
import { formatNaira } from "@/lib/properties/format";
import { pct } from "@/lib/trust/money";
import { getProvider } from "@/lib/trust/provider";
import { TestModeBanner } from "@/components/TestModeBanner";
import { STATUS_LABEL } from "../page";
import { TrustActions } from "./TrustActions";

const EVENT_LABEL: Record<string, string> = {
  CREATED: "Transaction created",
  ACCEPTED: "Agreement accepted",
  AGREED: "Both parties agreed",
  PAYMENT_STARTED: "Payment started",
  FUNDED: "Payment received and held",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  DUPLICATE_PAYMENT: "Duplicate payment flagged",
};

export default async function TrustDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const t = await db.trustTransaction.findUnique({
    where: { id },
    include: {
      client: { select: { fullName: true } },
      payee: { select: { fullName: true } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  const isAdmin = user.accountType === "ADMIN";
  if (!t || (!isAdmin && t.clientId !== user.id && t.payeeId !== user.id)) notFound();

  const iAmClient = t.clientId === user.id;
  const iAmPayee = t.payeeId === user.id;
  const myAccepted = iAmClient ? t.clientAcceptedAt : t.payeeAcceptedAt;
  const s = STATUS_LABEL[t.status];
  const items = Array.isArray(t.lineItems) ? (t.lineItems as { label: string; amount: number }[]) : [];
  const conversation = await db.conversation.findFirst({
    where: { propertyId: t.propertyId, clientId: t.clientId },
    select: { id: true },
  });
  const who = (uid: string | null) => (uid === t.clientId ? t.client.fullName : uid === t.payeeId ? t.payee.fullName : "Floora-X");

  let next = "";
  if (t.status === "AWAITING_AGREEMENT") {
    next = myAccepted || isAdmin ? "Waiting for the other person to accept the agreement." : "Read the agreement below, then accept it.";
  } else if (t.status === "AWAITING_PAYMENT") {
    next = iAmClient
      ? `Both sides agreed. Pay ${formatNaira(Number(t.clientPays))}${t.paymentDeadline ? ` before ${fmtLagos(t.paymentDeadline)}` : ""}.`
      : "Both sides agreed. Waiting for the client to pay.";
  } else if (t.status === "FUNDED") {
    next = "The money is held. Handover confirmation, release and disputes arrive in the next update.";
  }

  return (
    <div className="space-y-6">
      {getProvider().isTest && <TestModeBanner />}
      <Link href={isAdmin ? "/dashboard/admin/trust" : "/dashboard/trust"} className="text-sm font-semibold text-teal">&larr; Back</Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold md:text-3xl">{t.propertyTitle}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>
      </div>
      <p className="text-sm text-ink/70">
        {t.reference} &middot; Client: {t.client.fullName} &middot; Payee: {t.payee.fullName}
      </p>

      {next && (
        <div className="space-y-3 rounded-2xl border border-navy/10 bg-white p-5">
          <p className="font-semibold text-navy">{next}</p>
          <TrustActions
            id={t.id}
            canAccept={(iAmClient || iAmPayee) && t.status === "AWAITING_AGREEMENT" && !myAccepted}
            canPay={iAmClient && t.status === "AWAITING_PAYMENT"}
            canCancel={(iAmClient || iAmPayee) && (t.status === "AWAITING_AGREEMENT" || t.status === "AWAITING_PAYMENT")}
            totalText={formatNaira(Number(t.clientPays))}
          />
        </div>
      )}

      <div className="space-y-2 rounded-2xl border border-navy/10 bg-white p-6 text-sm">
        <h2 className="text-lg font-bold text-navy">Amounts</h2>
        {items.map((i) => (
          <p key={i.label} className="flex justify-between"><span>{i.label}</span><span className="font-semibold">{formatNaira(i.amount)}</span></p>
        ))}
        <p className="flex justify-between border-t border-navy/10 pt-2"><span>Protected amount</span><strong>{formatNaira(Number(t.protectedAmount))}</strong></p>
        <p className="flex justify-between"><span>Floora-Trust fee paid by the client ({pct(t.clientFeeBps)})</span><span>{formatNaira(Number(t.clientFee))}</span></p>
        <p className="flex justify-between text-base font-bold text-navy"><span>Total the client pays</span><span>{formatNaira(Number(t.clientPays))}</span></p>
        <p className="flex justify-between"><span>Fee deducted from the payee ({pct(t.sellerFeeBps)})</span><span>{formatNaira(Number(t.sellerFee))}</span></p>
        <p className="flex justify-between font-semibold"><span>Released to the payee</span><span>{formatNaira(Number(t.payoutAmount))}</span></p>
        <p className="pt-2 text-xs text-ink/60">
          Expected handover: {t.expectedCompletionAt.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" })}
        </p>
        {conversation && (
          <p className="pt-1">
            <Link href={`/dashboard/messages/${conversation.id}`} className="font-semibold text-teal hover:underline">Open the conversation about this property</Link>
          </p>
        )}
      </div>

      <details className="rounded-2xl border border-navy/10 bg-white p-6">
        <summary className="cursor-pointer text-lg font-bold text-navy">Agreement</summary>
        <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink/85">{t.agreementText}</pre>
      </details>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-navy">History</h2>
        <ul className="space-y-1 text-sm text-ink/75">
          {t.events.map((e) => (
            <li key={e.id}>
              {fmtLagos(e.createdAt)} &middot; {EVENT_LABEL[e.type] ?? e.type}
              {e.actorId ? ` · ${who(e.actorId)}` : ""}
              {isAdmin && e.note ? ` · ${e.note}` : ""}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}