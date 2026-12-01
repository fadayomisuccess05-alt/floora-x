import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatNaira } from "@/lib/properties/format";
import { getProvider } from "@/lib/trust/provider";
import { TestModeBanner } from "@/components/TestModeBanner";
import { FakePay } from "./FakePay";

export default async function FakePayPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const user = await requireUser();
  if (!getProvider().isTest) notFound();

  const { ref } = await searchParams;
  const f = ref
    ? await db.trustFunding.findUnique({ where: { reference: ref }, include: { transaction: { select: { clientId: true, propertyTitle: true } } } })
    : null;
  if (!f || f.transaction.clientId !== user.id) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <TestModeBanner />
      <h1 className="text-2xl font-bold md:text-3xl">Test checkout</h1>
      <div className="space-y-1 rounded-2xl border border-navy/10 bg-white p-6">
        <p className="text-sm text-ink/70">{f.transaction.propertyTitle}</p>
        <p className="text-3xl font-bold text-navy">{formatNaira(Number(f.amountNaira))}</p>
        <p className="text-xs text-ink/60">Reference {f.reference}</p>
      </div>
      {f.status === "INITIATED" ? <FakePay reference={f.reference} /> : <p className="text-ink/75">This payment was already processed.</p>}
    </div>
  );
}