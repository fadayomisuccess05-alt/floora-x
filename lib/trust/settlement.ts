import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { formatNaira } from "@/lib/properties/format";
import { getProvider } from "@/lib/trust/provider";

export type StartResult = { ok: true; outcome: string } | { ok: false; error: string };
const bad = (error: string): StartResult => ({ ok: false, error });

// Moves a funded transaction into settlement. Only a FUNDED transaction can be settled.
export async function startSettlement(a: {
  transactionId: string;
  kind: "RELEASE" | "REFUND";
  actorId: string;
  reason: string;
}): Promise<StartResult> {
  const t = await db.trustTransaction.findUnique({ where: { id: a.transactionId } });
  if (!t) return bad("Transaction not found.");
  if (t.status !== "FUNDED") return bad("This transaction is not holding funds.");

  // Release: the payee gets the protected amount minus their fee. Refund: the client gets everything back, fee included.
  const payout = a.kind === "RELEASE" ? Number(t.payoutAmount) : 0;
  const refund = a.kind === "REFUND" ? Number(t.clientPays) : 0;
  const reference = `fxs_${randomUUID().replace(/-/g, "")}`;

  const started = await db.$transaction(async (tx) => {
    const moved = await tx.trustTransaction.updateMany({ where: { id: t.id, status: "FUNDED" }, data: { status: "SETTLING" } });
    if (moved.count === 0) return false;
    await tx.trustSettlement.create({
      data: {
        transactionId: t.id,
        kind: a.kind,
        payoutNaira: BigInt(payout),
        refundNaira: BigInt(refund),
        reference,
        reason: a.reason.slice(0, 300),
        actorId: a.actorId,
      },
    });
    await tx.trustEvent.create({
      data: { transactionId: t.id, actorId: a.actorId, type: "SETTLEMENT_STARTED", note: `${a.kind}: ${a.reason}` },
    });
    await tx.auditLog.create({
      data: { actorId: a.actorId, action: `TRUST_${a.kind}_STARTED`, entityType: "TrustTransaction", entityId: t.id, newValues: { reference, payout, refund } },
    });
    return true;
  });
  if (!started) return bad("This was just updated. Please refresh.");

  try {
    await getProvider().executeSettlement({ reference, transactionReference: t.reference, payoutNaira: payout, refundNaira: refund });
  } catch (e) {
    console.error("Settlement start failed:", e instanceof Error ? e.message : e);
    await db.$transaction([
      db.trustSettlement.updateMany({ where: { reference, status: "INITIATED" }, data: { status: "FAILED" } }),
      db.trustTransaction.updateMany({ where: { id: t.id, status: "SETTLING" }, data: { status: "FUNDED" } }),
      db.trustEvent.create({ data: { transactionId: t.id, type: "SETTLEMENT_FAILED", note: `Could not start settlement ${reference}.` } }),
    ]);
    return bad("We could not start the settlement. Nothing was changed. Please try again.");
  }

  return { ok: true, outcome: await settleSettlement(reference) };
}

export type SettleOutcome = "done" | "already" | "failed" | "pending" | "unknown";

// Asks the provider if the settlement really happened. Nothing is marked complete until it says so.
export async function settleSettlement(reference: string): Promise<SettleOutcome> {
  const s = await db.trustSettlement.findUnique({ where: { reference }, include: { transaction: true } });
  if (!s) return "unknown";
  if (s.status === "SUCCESSFUL") return "already";
  if (s.status === "FAILED") return "failed";

  let v;
  try {
    v = await getProvider().verifySettlement(reference);
  } catch (e) {
    console.error("Settlement verify failed:", e instanceof Error ? e.message : e);
    return "pending";
  }
  if (v.status === "pending") return "pending";

  const t = s.transaction;

  if (v.status === "failed") {
    await db.$transaction([
      db.trustSettlement.updateMany({ where: { id: s.id, status: "INITIATED" }, data: { status: "FAILED" } }),
      db.trustTransaction.updateMany({ where: { id: t.id, status: "SETTLING" }, data: { status: "FUNDED" } }),
      db.trustEvent.create({ data: { transactionId: t.id, type: "SETTLEMENT_FAILED", note: `Settlement ${reference} failed. Funds are still held.` } }),
    ]);
    return "failed";
  }

  const now = new Date();
  const toPayee = Number(s.payoutNaira) > 0;

  const result = await db.$transaction(async (tx) => {
    const first = await tx.trustSettlement.updateMany({
      where: { id: s.id, status: "INITIATED" }, // only the first confirmation counts
      data: { status: "SUCCESSFUL", completedAt: now },
    });
    if (first.count === 0) return "already" as const;

    await tx.trustTransaction.updateMany({
      where: { id: t.id, status: "SETTLING" },
      data: { status: toPayee ? "COMPLETED" : "REFUNDED", completedAt: now },
    });
    if (t.offerId) {
      await tx.offer.updateMany({
        where: { id: t.offerId },
        data: { status: "WITHDRAWN" },
      });
    }
    await tx.trustEvent.create({
      data: {
        transactionId: t.id,
        type: toPayee ? "RELEASED" : "REFUNDED",
        note: toPayee
          ? `${formatNaira(Number(s.payoutNaira))} released. Reference ${reference}.`
          : `${formatNaira(Number(s.refundNaira))} refunded. Reference ${reference}.`,
      },
    });
    await tx.property.updateMany({
      where: { id: t.propertyId, listingStatus: "RESERVED" },
      data: { listingStatus: toPayee ? (t.transactionType === "FOR_SALE" ? "SOLD" : "RENTED") : "PUBLISHED" },
    });
    return "done" as const;
  });

  if (result === "done") {
    const link = `/dashboard/trust/${t.id}`;
    const body = `"${t.propertyTitle}" (${t.reference})`;
    if (toPayee) {
      await notify(t.payeeId, { type: "TRUST", title: `Payment released: ${formatNaira(Number(s.payoutNaira))}`, body, href: link, refKey: `trust:${t.id}` });
      await notify(t.clientId, { type: "TRUST", title: "Payment released to the payee", body, href: link, refKey: `trust:${t.id}` });
    } else {
      await notify(t.clientId, { type: "TRUST", title: `Refund completed: ${formatNaira(Number(s.refundNaira))}`, body, href: link, refKey: `trust:${t.id}` });
      await notify(t.payeeId, { type: "TRUST", title: "The transaction was refunded", body, href: link, refKey: `trust:${t.id}` });
    }
  }
  return result;
}