import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";

export const dynamic = "force-dynamic";

// Closes agreements nobody accepted in time and payments that were never made
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const now = new Date();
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
  return Response.json({ expired });
}