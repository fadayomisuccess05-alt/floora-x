"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { startSettlement } from "@/lib/trust/settlement";

type Result = { ok: true } | { ok: false; error: string; needsLogin?: boolean };

export async function releasePayment(id: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return { ok: false, error: "Log in first.", needsLogin: true };

  const t = await db.trustTransaction.findUnique({ where: { id } });
  if (!t || t.clientId !== user.id) return { ok: false, error: "Only the client can release the payment." };
  if (t.status !== "FUNDED") return { ok: false, error: "This transaction is not holding funds." };

  const res = await startSettlement({
    transactionId: id,
    kind: "RELEASE",
    actorId: user.id,
    reason: "The client confirmed handover.",
  });
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath(`/dashboard/trust/${id}`);
  revalidatePath("/dashboard/trust");
  return { ok: true };
}

// After payment: the client may cancel before the handover date, the payee at any time
export async function cancelAfterPayment(id: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user || user.accountStatus !== "ACTIVE") return { ok: false, error: "Log in first.", needsLogin: true };

  const t = await db.trustTransaction.findUnique({ where: { id } });
  if (!t || (t.clientId !== user.id && t.payeeId !== user.id)) return { ok: false, error: "Transaction not found." };
  if (t.status !== "FUNDED") return { ok: false, error: "This transaction is not holding funds." };

  const iAmClient = t.clientId === user.id;
  if (iAmClient && t.expectedCompletionAt.getTime() <= Date.now()) {
    return {
      ok: false,
      error: "The handover date has passed, so a refund now has to be decided through a dispute. That option arrives in the next update.",
    };
  }

  const res = await startSettlement({
    transactionId: id,
    kind: "REFUND",
    actorId: user.id,
    reason: iAmClient ? "Cancelled by the client before the handover date." : "Cancelled by the payee.",
  });
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath(`/dashboard/trust/${id}`);
  revalidatePath("/dashboard/trust");
  return { ok: true };
}