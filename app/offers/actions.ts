"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { formatNaira, PERIOD_LABEL } from "@/lib/properties/format";
import { OFFER_DAYS, validateOfferPrice } from "@/lib/offers/rules";

type Result = { ok: true } | { ok: false; error: string; needsLogin?: boolean };
const fail = (error: string, needsLogin = false): Result => ({ ok: false, error, needsLogin });

const DAY = 24 * 3600 * 1000;
const cleanText = (t: string | undefined) => (t ?? "").trim().slice(0, 500) || null;
const validDays = (d: number) => (OFFER_DAYS as readonly number[]).includes(d);

export async function makeOffer(
  propertyId: string,
  price: number,
  conditions: string,
  days: number
): Promise<Result> {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return fail("Log in to make an offer.", true);
  if (user.accountType === "ADMIN") return fail("Administrator accounts can't make offers.");
  if (!validDays(days)) return fail("Choose how long the offer stays open.");

  const p = await db.property.findFirst({
    where: { id: propertyId, listingStatus: "PUBLISHED" },
    select: { id: true, title: true, postedById: true, expiresAt: true, priceNaira: true, pricePeriod: true },
  });
  if (!p || (p.expiresAt && p.expiresAt < new Date())) return fail("This property is no longer available.");
  if (p.postedById === user.id) return fail("This is your own listing.");

  const problem = validateOfferPrice(price, Number(p.priceNaira));
  if (problem) return fail(problem);

  const open = await db.offer.findFirst({
    where: { propertyId: p.id, clientId: user.id, status: "OPEN", expiresAt: { gt: new Date() } },
    select: { id: true },
  });
  if (open) return fail("You already have an open offer on this property. Manage it under Offers.");

  const today = await db.offer.count({ where: { clientId: user.id, createdAt: { gte: new Date(Date.now() - DAY) } } });
  if (today >= 10) return fail("You have made many offers today. Please try again tomorrow.");

  const offer = await db.$transaction(async (tx) => {
    const o = await tx.offer.create({
      data: {
        propertyId: p.id,
        clientId: user.id,
        repId: p.postedById,
        askingPrice: p.priceNaira,
        pricePeriod: p.pricePeriod,
        currentPrice: BigInt(price),
        conditions: cleanText(conditions),
        expiresAt: new Date(Date.now() + days * DAY),
        proposedById: user.id,
      },
    });
    await tx.offerEvent.create({
      data: { offerId: o.id, actorId: user.id, type: "PROPOSED", price: BigInt(price), conditions: o.conditions },
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: "OFFER_MADE", entityType: "Offer", entityId: o.id, newValues: { propertyId: p.id, price } },
    });
    return o;
  });

  await notify(p.postedById, {
    type: "OFFER",
    title: "New offer received",
    body: `${user.fullName} offered ${formatNaira(price)}${PERIOD_LABEL[p.pricePeriod]} for "${p.title}"`,
    href: "/dashboard/offers",
    refKey: `offer:${offer.id}`,
  });

  revalidatePath("/dashboard/offers");
  return { ok: true };
}

export async function respondOffer(
  id: string,
  action: "ACCEPT" | "DECLINE" | "COUNTER",
  price?: number,
  conditions?: string,
  days?: number
): Promise<Result> {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return fail("Log in first.", true);

  const o = await db.offer.findUnique({
    where: { id },
    include: { property: { select: { title: true, listingStatus: true } } },
  });
  if (!o || (o.clientId !== user.id && o.repId !== user.id)) return fail("Offer not found.");
  if (o.status !== "OPEN") return fail("This offer is already closed.");
  if (o.proposedById === user.id) return fail("You are waiting for the other person to respond.");

  if (o.expiresAt < new Date()) {
    await db.$transaction([
      db.offer.updateMany({ where: { id: o.id, status: "OPEN" }, data: { status: "EXPIRED" } }),
      db.offerEvent.create({ data: { offerId: o.id, type: "EXPIRED" } }),
    ]);
    revalidatePath("/dashboard/offers");
    return fail("This offer has expired.");
  }

  const otherId = o.clientId === user.id ? o.repId : o.clientId;
  const title = o.property.title;
  const period = PERIOD_LABEL[o.pricePeriod];
  // Only changes the offer if nobody else has changed it since it was loaded
  const unchanged = { id: o.id, status: "OPEN" as const, proposedById: o.proposedById };

  if (action === "ACCEPT") {
    if (!["PUBLISHED", "RESERVED"].includes(o.property.listingStatus)) {
      return fail("This property is no longer available.");
    }
    const r = await db.offer.updateMany({ where: unchanged, data: { status: "ACCEPTED" } });
    if (r.count === 0) return fail("This offer was just updated. Please refresh.");
    await db.offerEvent.create({ data: { offerId: o.id, actorId: user.id, type: "ACCEPTED", price: o.currentPrice } });
    await notify(otherId, {
      type: "OFFER",
      title: "Offer accepted",
      body: `${formatNaira(Number(o.currentPrice))}${period} for "${title}"`,
      href: "/dashboard/offers",
      refKey: `offer:${o.id}`,
    });
  } else if (action === "DECLINE") {
    const r = await db.offer.updateMany({ where: unchanged, data: { status: "DECLINED" } });
    if (r.count === 0) return fail("This offer was just updated. Please refresh.");
    await db.offerEvent.create({ data: { offerId: o.id, actorId: user.id, type: "DECLINED" } });
    await notify(otherId, {
      type: "OFFER",
      title: "Offer declined",
      body: `"${title}"`,
      href: "/dashboard/offers",
      refKey: `offer:${o.id}`,
    });
  } else if (action === "COUNTER") {
    if (typeof price !== "number" || typeof days !== "number" || !validDays(days)) {
      return fail("Enter a price and how long it stays open.");
    }
    const problem = validateOfferPrice(price, Number(o.askingPrice));
    if (problem) return fail(problem);
    const text = cleanText(conditions);
    const r = await db.offer.updateMany({
      where: unchanged,
      data: {
        currentPrice: BigInt(price),
        conditions: text,
        expiresAt: new Date(Date.now() + days * DAY),
        proposedById: user.id,
      },
    });
    if (r.count === 0) return fail("This offer was just updated. Please refresh.");
    await db.offerEvent.create({
      data: { offerId: o.id, actorId: user.id, type: "COUNTERED", price: BigInt(price), conditions: text },
    });
    await notify(otherId, {
      type: "OFFER",
      title: "Counteroffer received",
      body: `${formatNaira(price)}${period} for "${title}"`,
      href: "/dashboard/offers",
      refKey: `offer:${o.id}`,
    });
  } else {
    return fail("Unknown action.");
  }

  await db.auditLog.create({
    data: { actorId: user.id, action: `OFFER_${action}`, entityType: "Offer", entityId: o.id },
  });
  revalidatePath("/dashboard/offers");
  return { ok: true };
}

export async function withdrawOffer(id: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return fail("Log in first.", true);

  const o = await db.offer.findUnique({ where: { id }, include: { property: { select: { title: true } } } });
  if (!o || (o.clientId !== user.id && o.repId !== user.id)) return fail("Offer not found.");
  if (o.proposedById !== user.id) return fail("You can only withdraw your own proposal.");

  const r = await db.offer.updateMany({ where: { id: o.id, status: "OPEN", proposedById: user.id }, data: { status: "WITHDRAWN" } });
  if (r.count === 0) return fail("This offer can no longer be withdrawn.");
  await db.offerEvent.create({ data: { offerId: o.id, actorId: user.id, type: "WITHDRAWN" } });

  await notify(o.clientId === user.id ? o.repId : o.clientId, {
    type: "OFFER",
    title: "Offer withdrawn",
    body: `"${o.property.title}"`,
    href: "/dashboard/offers",
    refKey: `offer:${o.id}`,
  });
  await db.auditLog.create({ data: { actorId: user.id, action: "OFFER_WITHDRAWN", entityType: "Offer", entityId: o.id } });
  revalidatePath("/dashboard/offers");
  return { ok: true };
}