"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getTrustSettings } from "@/lib/trust/settings";

type Result = { ok: true } | { ok: false; error: string };

export type TrustSettingsInput = {
  clientFeePct: number;
  sellerFeePct: number;
  maxAmountNaira: number;
  agreementHours: number;
  paymentHours: number;
  confirmationHours: number;
  evidenceDays: number;
  decisionDays: number;
};

const whole = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

export async function saveTrustSettings(input: TrustSettingsInput): Promise<Result> {
  const admin = await requireUser(["ADMIN"]);

  const clientBps = Math.round(input.clientFeePct * 100);
  const sellerBps = Math.round(input.sellerFeePct * 100);
  if (!whole(clientBps, 0, 1000) || !whole(sellerBps, 0, 1000)) return { ok: false, error: "Fees must be between 0% and 10%." };
  if (!whole(input.maxAmountNaira, 10000, 2000000000)) return { ok: false, error: "The maximum amount must be between ₦10,000 and ₦2,000,000,000." };
  if (!whole(input.agreementHours, 1, 720)) return { ok: false, error: "Agreement time must be 1 to 720 hours." };
  if (!whole(input.paymentHours, 1, 720)) return { ok: false, error: "Payment time must be 1 to 720 hours." };
  if (!whole(input.confirmationHours, 1, 720)) return { ok: false, error: "The confirmation window must be 1 to 720 hours." };
  if (!whole(input.evidenceDays, 1, 30)) return { ok: false, error: "The evidence period must be 1 to 30 days." };
  if (!whole(input.decisionDays, 1, 60)) return { ok: false, error: "The decision target must be 1 to 60 days." };

  const old = await getTrustSettings();
  const next = {
    clientFeeBps: clientBps,
    sellerFeeBps: sellerBps,
    maxAmountNaira: input.maxAmountNaira,
    agreementHours: input.agreementHours,
    paymentHours: input.paymentHours,
    confirmationHours: input.confirmationHours,
    evidenceDays: input.evidenceDays,
    decisionDays: input.decisionDays,
  };

  await db.$transaction([
    db.trustSettings.update({ where: { id: "default" }, data: { ...next, updatedById: admin.id } }),
    db.monetizationChangeLog.create({
      data: {
        adminId: admin.id,
        entityType: "TrustSettings",
        entityId: "default",
        oldValue: {
          clientFeeBps: old.clientFeeBps, sellerFeeBps: old.sellerFeeBps, maxAmountNaira: old.maxAmountNaira,
          agreementHours: old.agreementHours, paymentHours: old.paymentHours, confirmationHours: old.confirmationHours,
          evidenceDays: old.evidenceDays, decisionDays: old.decisionDays,
        },
        newValue: next,
      },
    }),
  ]);
  revalidatePath("/dashboard/admin/trust");
  return { ok: true };
}