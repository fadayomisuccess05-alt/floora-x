"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { isEnabled } from "@/lib/flags";
import { notify } from "@/lib/notifications";
import { PERIOD_LABEL, TX_LABEL, formatNaira } from "@/lib/properties/format";
import { buildAgreement } from "@/lib/trust/agreement";
import { trustProblems } from "@/lib/trust/eligibility";
import { computeAmounts } from "@/lib/trust/money";
import { getProvider } from "@/lib/trust/provider";
import { getTrustSettings } from "@/lib/trust/settings";
import { settleFunding } from "@/lib/trust/settle";

type Result =
  | { ok: true; id?: string; url?: string; outcome?: string }
  | { ok: false; error: string; needsLogin?: boolean };
const fail = (error: string, needsLogin = false): Result => ({ ok: false, error, needsLogin });

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const ENDED = ["CANCELLED", "EXPIRED", "REFUNDED"] as const;

async function requireTrustUser() {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return null;
  return user;
}

export async function createTrustTransaction(offerId: string, completionDate: string, extra: string): Promise<Result> {
  const user = await requireTrustUser();
  if (!user) return fail("Log in first.", true);
  if (user.accountType === "ADMIN") return fail("Administrator accounts can't start transactions.");
  if (!(await isEnabled("trust_enabled"))) return fail("Floora-Trust is not available right now.");

  const offer = await db.offer.findUnique({
    where: { id: offerId },
    include: {
      property: { select: { id: true, title: true, listingStatus: true, additionalCharges: true, agencyId: true, transactionType: true } },
      client: { select: { fullName: true } },
      rep: { select: { fullName: true } },
    },
  });
  if (!offer || (offer.clientId !== user.id && offer.repId !== user.id)) return fail("Offer not found.");
  if (offer.status !== "ACCEPTED") return fail("Only an accepted offer can become a protected transaction.");
  if (!["PUBLISHED", "RESERVED"].includes(offer.property.listingStatus)) return fail("This property is no longer available.");

  const existing = await db.trustTransaction.findFirst({
    where: { offerId: offer.id, status: { notIn: [...ENDED] } },
    select: { id: true },
  });
  if (existing) return { ok: true, id: existing.id };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(completionDate)) return fail("Choose the expected handover date.");
  const completion = new Date(`${completionDate}T09:00:00+01:00`);
  if (Number.isNaN(completion.getTime()) || completion.getTime() < Date.now() + DAY) return fail("The handover date must be at least a day from now.");
  if (completion.getTime() > Date.now() + 120 * DAY) return fail("The handover date must be within the next 120 days.");

  const settings = await getTrustSettings();

  // Line items: the agreed price plus the charges listed on the property
  const period = PERIOD_LABEL[offer.pricePeriod];
  const items: { label: string; amount: number }[] = [{ label: `Agreed price${period}`, amount: Number(offer.currentPrice) }];
  if (Array.isArray(offer.property.additionalCharges)) {
    for (const c of offer.property.additionalCharges as { label: string; amount: number }[]) {
      if (c && Number(c.amount) > 0) items.push({ label: String(c.label).slice(0, 60), amount: Number(c.amount) });
    }
  }
  const protectedAmount = items.reduce((s, i) => s + i.amount, 0);
  if (protectedAmount <= 0) return fail("The amount is not valid.");

  const problems = await trustProblems({ clientId: offer.clientId, payeeId: offer.repId, amount: protectedAmount, maxAmount: settings.maxAmountNaira });
  if (problems.length > 0) return fail(problems[0]);

  const m = computeAmounts(protectedAmount, settings.clientFeeBps, settings.sellerFeeBps);
  const conditions = [offer.conditions, extra.trim().slice(0, 500)].filter(Boolean).join("\n") || null;
  const reference = `FXT-${randomBytes(5).toString("hex").toUpperCase()}`;
  const now = new Date();

  const agreementText = buildAgreement({
    reference,
    clientName: offer.client.fullName,
    payeeName: offer.rep.fullName,
    propertyTitle: offer.property.title,
    typeLabel: TX_LABEL[offer.property.transactionType] ?? offer.property.transactionType,
    items,
    protectedAmount,
    clientFee: m.clientFee,
    clientFeeBps: settings.clientFeeBps,
    clientPays: m.clientPays,
    sellerFee: m.sellerFee,
    sellerFeeBps: settings.sellerFeeBps,
    payout: m.payout,
    conditions,
    completionText: completion.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }),
    paymentHours: settings.paymentHours,
    confirmationHours: settings.confirmationHours,
    evidenceDays: settings.evidenceDays,
    decisionDays: settings.decisionDays,
  });

  const iAmClient = offer.clientId === user.id;
  const created = await db.$transaction(async (tx) => {
    const t = await tx.trustTransaction.create({
      data: {
        reference,
        offerId: offer.id,
        propertyId: offer.property.id,
        clientId: offer.clientId,
        payeeId: offer.repId,
        agencyId: offer.property.agencyId,
        createdById: user.id,
        transactionType: offer.property.transactionType,
        propertyTitle: offer.property.title,
        protectedAmount: BigInt(protectedAmount),
        clientFee: BigInt(m.clientFee),
        sellerFee: BigInt(m.sellerFee),
        clientFeeBps: settings.clientFeeBps,
        sellerFeeBps: settings.sellerFeeBps,
        clientPays: BigInt(m.clientPays),
        payoutAmount: BigInt(m.payout),
        lineItems: items,
        conditions,
        agreementText,
        expectedCompletionAt: completion,
        agreementDeadline: new Date(now.getTime() + settings.agreementHours * HOUR),
        ...(iAmClient ? { clientAcceptedAt: now } : { payeeAcceptedAt: now }),
      },
    });
    await tx.trustEvent.create({ data: { transactionId: t.id, actorId: user.id, type: "CREATED", note: `Created from offer ${offer.id}.` } });
    await tx.trustEvent.create({ data: { transactionId: t.id, actorId: user.id, type: "ACCEPTED", note: "Accepted the agreement." } });
    await tx.auditLog.create({
      data: { actorId: user.id, action: "TRUST_CREATED", entityType: "TrustTransaction", entityId: t.id, newValues: { reference, protectedAmount } },
    });
    return t;
  });

  await notify(iAmClient ? offer.repId : offer.clientId, {
    type: "TRUST",
    title: "Protected transaction proposed",
    body: `"${offer.property.title}": ${formatNaira(protectedAmount)}. Review and accept the agreement.`,
    href: `/dashboard/trust/${created.id}`,
    refKey: `trust:${created.id}`,
  });

  revalidatePath("/dashboard/trust");
  return { ok: true, id: created.id };
}

export async function acceptAgreement(id: string): Promise<Result> {
  const user = await requireTrustUser();
  if (!user) return fail("Log in first.", true);

  const t = await db.trustTransaction.findUnique({ where: { id } });
  if (!t || (t.clientId !== user.id && t.payeeId !== user.id)) return fail("Transaction not found.");
  if (t.status !== "AWAITING_AGREEMENT") return fail("This agreement is no longer open.");
  if (t.agreementDeadline < new Date()) return fail("The time to accept this agreement has passed.");

  const iAmClient = t.clientId === user.id;
  if (iAmClient ? t.clientAcceptedAt : t.payeeAcceptedAt) return fail("You have already accepted.");

  const settings = await getTrustSettings();
  const problems = await trustProblems({ clientId: t.clientId, payeeId: t.payeeId, amount: Number(t.protectedAmount), maxAmount: settings.maxAmountNaira });
  if (problems.length > 0) return fail(problems[0]);

  const now = new Date();
  const both = iAmClient ? !!t.payeeAcceptedAt : !!t.clientAcceptedAt;
  const data = {
    ...(iAmClient ? { clientAcceptedAt: now } : { payeeAcceptedAt: now }),
    ...(both ? { status: "AWAITING_PAYMENT" as const, paymentDeadline: new Date(now.getTime() + settings.paymentHours * HOUR) } : {}),
  };
  const r = iAmClient
    ? await db.trustTransaction.updateMany({ where: { id, status: "AWAITING_AGREEMENT", clientAcceptedAt: null }, data })
    : await db.trustTransaction.updateMany({ where: { id, status: "AWAITING_AGREEMENT", payeeAcceptedAt: null }, data });
  if (r.count === 0) return fail("This was just updated. Please refresh.");

  await db.trustEvent.create({ data: { transactionId: id, actorId: user.id, type: "ACCEPTED", note: "Accepted the agreement." } });
  if (both) await db.trustEvent.create({ data: { transactionId: id, type: "AGREED", note: "Both parties accepted. Awaiting payment." } });

  await notify(iAmClient ? t.payeeId : t.clientId, {
    type: "TRUST",
    title: both ? "Agreement accepted by both sides" : "Agreement accepted",
    body: both ? `"${t.propertyTitle}": the client can now pay.` : `"${t.propertyTitle}"`,
    href: `/dashboard/trust/${id}`,
    refKey: `trust:${id}`,
  });

  revalidatePath(`/dashboard/trust/${id}`);
  return { ok: true };
}

export async function cancelTrustTransaction(id: string): Promise<Result> {
  const user = await requireTrustUser();
  if (!user) return fail("Log in first.", true);

  const t = await db.trustTransaction.findUnique({ where: { id } });
  if (!t || (t.clientId !== user.id && t.payeeId !== user.id)) return fail("Transaction not found.");
  if (t.status !== "AWAITING_AGREEMENT" && t.status !== "AWAITING_PAYMENT") {
    return fail("This transaction can't be cancelled here. Cancelling after payment is handled in a later update.");
  }

  const r = await db.trustTransaction.updateMany({
    where: { id, status: { in: ["AWAITING_AGREEMENT", "AWAITING_PAYMENT"] } },
    data: { status: "CANCELLED" },
  });
  if (r.count === 0) return fail("This was just updated. Please refresh.");

  await db.trustEvent.create({ data: { transactionId: id, actorId: user.id, type: "CANCELLED", note: "Cancelled before payment." } });
  await notify(t.clientId === user.id ? t.payeeId : t.clientId, {
    type: "TRUST",
    title: "Protected transaction cancelled",
    body: `"${t.propertyTitle}" (${t.reference})`,
    href: `/dashboard/trust/${id}`,
    refKey: `trust:${id}`,
  });
  revalidatePath("/dashboard/trust");
  revalidatePath(`/dashboard/trust/${id}`);
  return { ok: true };
}

export async function startFunding(id: string): Promise<Result> {
  const user = await requireTrustUser();
  if (!user) return fail("Log in first.", true);
  if (!(await isEnabled("trust_enabled"))) return fail("Floora-Trust is not available right now.");

  const t = await db.trustTransaction.findUnique({ where: { id }, include: { client: { select: { email: true } } } });
  if (!t || t.clientId !== user.id) return fail("Only the client can pay.");
  if (t.status !== "AWAITING_PAYMENT") return fail("This transaction is not waiting for payment.");
  if (t.paymentDeadline && t.paymentDeadline < new Date()) return fail("The time to pay has passed.");

  const provider = getProvider();
  const reference = `fxp_${randomUUID().replace(/-/g, "")}`;
  await db.trustFunding.create({
    data: { transactionId: t.id, provider: provider.name, reference, amountNaira: t.clientPays },
  });

  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  try {
    const init = await provider.initiateFunding({ reference, amountNaira: Number(t.clientPays), email: t.client.email, origin });
    await db.trustEvent.create({ data: { transactionId: t.id, actorId: user.id, type: "PAYMENT_STARTED", note: reference } });
    return { ok: true, url: init.url };
  } catch (e) {
    console.error("Trust initiate failed:", e instanceof Error ? e.message : e);
    await db.trustFunding.update({ where: { reference }, data: { status: "FAILED" } });
    return fail("We could not start the payment. Please try again.");
  }
}

// Test mode only: stands in for the partner's checkout page
export async function completeTestFunding(reference: string, succeed: boolean): Promise<Result> {
  const user = await requireTrustUser();
  if (!user) return fail("Log in first.", true);
  if (!getProvider().isTest) return fail("Not available.");

  const f = await db.trustFunding.findUnique({ where: { reference }, include: { transaction: { select: { clientId: true } } } });
  if (!f || f.transaction.clientId !== user.id) return fail("Payment not found.");
  if (f.status !== "INITIATED") return fail("This payment was already processed.");

  await db.trustFunding.update({ where: { reference }, data: { providerStatus: succeed ? "paid" : "failed" } });
  const outcome = await settleFunding(reference);
  revalidatePath(`/dashboard/trust/${f.transactionId}`);
  return { ok: true, id: f.transactionId, outcome };
}