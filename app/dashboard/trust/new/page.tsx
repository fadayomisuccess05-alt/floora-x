import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { isEnabled } from "@/lib/flags";
import { PERIOD_LABEL, formatNaira } from "@/lib/properties/format";
import { trustProblems } from "@/lib/trust/eligibility";
import { computeAmounts, pct } from "@/lib/trust/money";
import { getProvider } from "@/lib/trust/provider";
import { getTrustSettings } from "@/lib/trust/settings";
import { TestModeBanner } from "@/components/TestModeBanner";
import { NewTrustForm } from "./NewTrustForm";

export default async function NewTrustPage({ searchParams }: { searchParams: Promise<{ offer?: string }> }) {
  const user = await requireUser();
  const { offer: offerId } = await searchParams;

  const box = (title: string, text: string) => (
    <div className="max-w-xl space-y-3">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      <p className="text-ink/75">{text}</p>
      <Link href="/dashboard/offers" className="inline-block rounded-full bg-amber px-6 py-3 font-bold text-navy">Back to offers</Link>
    </div>
  );

  if (user.accountType === "ADMIN") return box("Not available", "Administrator accounts can't start transactions.");
  if (!(await isEnabled("trust_enabled"))) return box("Floora-Trust is not available", "Protected transactions are switched off right now.");
  if (!offerId) return box("Choose an offer", "Open an accepted offer and choose Start a protected transaction.");

  const offer = await db.offer.findUnique({
    where: { id: offerId },
    include: { property: { select: { id: true, title: true, listingStatus: true, additionalCharges: true } }, client: { select: { fullName: true } }, rep: { select: { fullName: true } } },
  });
  if (!offer || (offer.clientId !== user.id && offer.repId !== user.id)) return box("Offer not found", "We could not find that offer.");
  if (offer.status !== "ACCEPTED") return box("Offer not accepted", "Only an accepted offer can become a protected transaction.");

  const existing = await db.trustTransaction.findFirst({
    where: { offerId: offer.id, status: { notIn: ["CANCELLED", "EXPIRED", "REFUNDED"] } },
    select: { id: true },
  });
  if (existing) redirect(`/dashboard/trust/${existing.id}`);

  const settings = await getTrustSettings();
  const period = PERIOD_LABEL[offer.pricePeriod];
  const items = [{ label: `Agreed price${period}`, amount: Number(offer.currentPrice) }];
  if (Array.isArray(offer.property.additionalCharges)) {
    for (const c of offer.property.additionalCharges as { label: string; amount: number }[]) {
      if (c && Number(c.amount) > 0) items.push({ label: String(c.label), amount: Number(c.amount) });
    }
  }
  const total = items.reduce((s, i) => s + i.amount, 0);
  const m = computeAmounts(total, settings.clientFeeBps, settings.sellerFeeBps);
  const problems = await trustProblems({ clientId: offer.clientId, payeeId: offer.repId, amount: total, maxAmount: settings.maxAmountNaira });

  const day = 24 * 3600 * 1000;
  const min = new Date(Date.now() + 2 * day).toISOString().slice(0, 10);
  const max = new Date(Date.now() + 119 * day).toISOString().slice(0, 10);

  return (
    <div className="max-w-2xl space-y-6">
      {getProvider().isTest && <TestModeBanner />}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Start a protected transaction</h1>
        <p className="mt-2 text-ink/75">{offer.property.title}</p>
      </div>

      <div className="space-y-2 rounded-2xl border border-navy/10 bg-white p-6 text-sm">
        {items.map((i) => (
          <p key={i.label} className="flex justify-between"><span>{i.label}</span><span className="font-semibold">{formatNaira(i.amount)}</span></p>
        ))}
        <p className="flex justify-between border-t border-navy/10 pt-2"><span>Protected amount</span><strong>{formatNaira(total)}</strong></p>
        <p className="flex justify-between"><span>Floora-Trust fee paid by the client ({pct(settings.clientFeeBps)})</span><span>{formatNaira(m.clientFee)}</span></p>
        <p className="flex justify-between text-base font-bold text-navy"><span>Total the client pays</span><span>{formatNaira(m.clientPays)}</span></p>
        <p className="flex justify-between"><span>Fee deducted from the payee ({pct(settings.sellerFeeBps)})</span><span>{formatNaira(m.sellerFee)}</span></p>
        <p className="flex justify-between font-semibold"><span>Released to the payee</span><span>{formatNaira(m.payout)}</span></p>
      </div>

      {problems.length > 0 ? (
        <div className="space-y-2 rounded-2xl bg-red-50 p-5 text-sm text-red-700">
          <p className="font-bold">This transaction can&rsquo;t be started yet:</p>
          <ul className="list-disc pl-5">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      ) : (
        <NewTrustForm offerId={offer.id} min={min} max={max} />
      )}
    </div>
  );
}