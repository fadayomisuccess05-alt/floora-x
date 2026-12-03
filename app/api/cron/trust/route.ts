import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { settleSettlement } from "@/lib/trust/settlement";
import { getTrustSettings } from "@/lib/trust/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const now = new Date();
  const settings = await getTrustSettings();

  // 1. Agreements nobody accepted in time, and payments never made
  const stale = await db.trustTransaction.findMany({
    where: {
      OR: [
        { status: "AWAITING_AGREEMENT", agreementDeadline: { lt: now } },
        { status: "AWAITING_PAYMENT", paymentDeadline: { lt: now } },
      ],
    },
    take: 200,
  });
  let expired = 0;
  for (const t of stale) {
    const r = await db.trustTransaction.updateMany({
      where: { id: t.id, status: { in: ["AWAITING_AGREEMENT", "AWAITING_PAYMENT"] } },
      data: { status: "EXPIRED" },
    });
    if (r.count === 0) continue;
    await db.trustEvent.create({ data: { transactionId: t.id, type: "EXPIRED", note: "The time limit passed." } });
    for (const uid of [t.clientId, t.payeeId]) {
      await notify(uid, {
        type: "TRUST",
        title: "Protected transaction expired",
        body: `"${t.propertyTitle}" (${t.reference})`,
        href: `/dashboard/trust/${t.id}`,
        refKey: `trust:${t.id}`,
      });
    }
    expired++;
  }

  // 2. Settlements that are still waiting for the provider to confirm
  const pending = await db.trustSettlement.findMany({
    where: { status: "INITIATED", createdAt: { lt: new Date(Date.now() - 60 * 1000) } },
    take: 50,
  });
  let settled = 0;
  for (const s of pending) {
    if ((await settleSettlement(s.reference)) === "done") settled++;
  }

  // 3. Reminders once the handover date has passed
  const waiting = await db.trustTransaction.findMany({
    where: { status: "FUNDED", expectedCompletionAt: { lt: now } },
    take: 200,
  });
  let reminders = 0;
  for (const t of waiting) {
    const hours = (now.getTime() - t.expectedCompletionAt.getTime()) / 3600000;
    const link = `/dashboard/trust/${t.id}`;

    if (hours >= 24 && !t.reminder1At) {
      await db.trustTransaction.update({ where: { id: t.id }, data: { reminder1At: now } });
      await db.trustEvent.create({ data: { transactionId: t.id, type: "REMINDER_SENT", note: "First reminder." } });
      await notify(t.clientId, {
        type: "TRUST",
        title: "Please confirm your handover",
        body: `"${t.propertyTitle}": confirm to release the payment, or tell us if there is a problem.`,
        href: link,
        refKey: `trust:${t.id}`,
      });
      reminders++;
    }
    if (hours >= 48 && !t.reminder2At) {
      await db.trustTransaction.update({ where: { id: t.id }, data: { reminder2At: now } });
      await db.trustEvent.create({ data: { transactionId: t.id, type: "REMINDER_SENT", note: "Second reminder." } });
      await notify(t.clientId, {
        type: "TRUST",
        title: "Second reminder: confirm your handover",
        body: `"${t.propertyTitle}": the payee is waiting.`,
        href: link,
        refKey: `trust:${t.id}`,
      });
      reminders++;
    }
    if (hours >= settings.confirmationHours && !t.windowEndedAt) {
      await db.trustTransaction.update({ where: { id: t.id }, data: { windowEndedAt: now } });
      await db.trustEvent.create({ data: { transactionId: t.id, type: "WINDOW_ENDED", note: "No confirmation from the client." } });
      await notify(t.payeeId, {
        type: "TRUST",
        title: "The client's confirmation window has ended",
        body: `"${t.propertyTitle}": the money is still held. You can ask for a review.`,
        href: link,
        refKey: `trust:${t.id}`,
      });
      await notify(t.clientId, {
        type: "TRUST",
        title: "The confirmation window has ended",
        body: `"${t.propertyTitle}": the payee has been told. Confirm now or tell us about a problem.`,
        href: link,
        refKey: `trust:${t.id}`,
      });
      reminders++;
    }
  }

  return Response.json({ expired, settled, reminders });
}