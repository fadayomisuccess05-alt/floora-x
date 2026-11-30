import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";

export const dynamic = "force-dynamic";

// Runs once a day: closes offers whose time ran out and tells both sides
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const stale = await db.offer.findMany({
    where: { status: "OPEN", expiresAt: { lt: new Date() } },
    include: { property: { select: { title: true } } },
    take: 200,
  });

  let expired = 0;
  for (const o of stale) {
    const r = await db.offer.updateMany({ where: { id: o.id, status: "OPEN" }, data: { status: "EXPIRED" } });
    if (r.count === 0) continue;
    await db.offerEvent.create({ data: { offerId: o.id, type: "EXPIRED" } });
    for (const uid of [o.clientId, o.repId]) {
      await notify(uid, {
        type: "OFFER",
        title: "Offer expired",
        body: `"${o.property.title}"`,
        href: "/dashboard/offers",
        refKey: `offer:${o.id}`,
      });
    }
    expired++;
  }
  return Response.json({ expired });
}