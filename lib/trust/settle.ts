import "server-only";
import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { getProvider } from "@/lib/trust/provider";

export type SettleResult = "funded" | "already" | "failed" | "pending" | "unknown";

export async function settleFunding(reference: string): Promise<SettleResult> {
  const f = await db.trustFunding.findUnique({ where: { reference }, include: { transaction: true } });
  if (!f) return "unknown";
  if (f.status === "SUCCESSFUL") return "already";

  let v;
  try {
    v = await getProvider().verifyFunding(reference);
  } catch (e) {
    console.error("Trust verify failed:", e instanceof Error ? e.message : e);
    return "pending";
  }

  if (v.status === "failed") {
    await db.trustFunding.updateMany({ where: { id: f.id, status: "INITIATED" }, data: { status: "FAILED" } });
    return "failed";
  }
  if (v.status !== "success") return "pending";

  // Never accept a payment for a different amount than the agreed total
  if (v.amountNaira !== Number(f.amountNaira) || v.amountNaira !== Number(f.transaction.clientPays)) {
    console.error("Trust amount mismatch for", reference);
    await db.trustFunding.updateMany({ where: { id: f.id, status: "INITIATED" }, data: { status: "FAILED" } });
    return "failed";
  }

  const now = new Date();
  const outcome = await db.$transaction(async (tx) => {
    const first = await tx.trustFunding.updateMany({
      where: { id: f.id, status: "INITIATED" }, // only the first confirmation counts
      data: { status: "SUCCESSFUL", paidAt: now },
    });
    if (first.count === 0) return "already" as const;

    const moved = await tx.trustTransaction.updateMany({
      where: { id: f.transactionId, status: "AWAITING_PAYMENT" },
      data: { status: "FUNDED", fundedAt: now },
    });
    if (moved.count === 0) {
      await tx.trustEvent.create({
        data: {
          transactionId: f.transactionId,
          type: "DUPLICATE_PAYMENT",
          note: `Payment ${reference} arrived when the transaction was not awaiting payment. An administrator must review and refund it.`,
        },
      });
      return "already" as const;
    }

    await tx.trustEvent.create({
      data: { transactionId: f.transactionId, actorId: f.transaction.clientId, type: "FUNDED", note: `Payment ${reference} confirmed.` },
    });
    await tx.property.updateMany({
      where: { id: f.transaction.propertyId, listingStatus: "PUBLISHED" },
      data: { listingStatus: "RESERVED" },
    });
    return "funded" as const;
  });

  if (outcome === "funded") {
    const body = `"${f.transaction.propertyTitle}" (${f.transaction.reference})`;
    await notify(f.transaction.payeeId, { type: "TRUST", title: "Payment received and held", body, href: `/dashboard/trust/${f.transactionId}`, refKey: `trust:${f.transactionId}` });
    await notify(f.transaction.clientId, { type: "TRUST", title: "Your payment is held safely", body, href: `/dashboard/trust/${f.transactionId}`, refKey: `trust:${f.transactionId}` });
  }
  return outcome;
}