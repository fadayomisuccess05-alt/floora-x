"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptAgreement, cancelTrustTransaction, startFunding } from "@/app/trust/actions";
import { cancelAfterPayment, releasePayment } from "@/app/trust/settle-actions";
import { useConfirm } from "@/components/ConfirmDialog";

type Props = {
  id: string;
  canAccept: boolean;
  canPay: boolean;
  canCancel: boolean;
  canRelease: boolean;
  canCancelFunded: boolean;
  cancelFundedLabel: string;
  totalText: string;
};

type Res = { ok: true; url?: string } | { ok: false; error: string };

export function TrustActions({ id, canAccept, canPay, canCancel, canRelease, canCancelFunded, cancelFundedLabel, totalText }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const confirm = useConfirm();

  if (!canAccept && !canPay && !canCancel && !canRelease && !canCancelFunded) return null;

  function run(fn: () => Promise<Res>) {
    setError("");
    start(async () => {
      const res = await fn();
      if (!res.ok) return setError(res.error);
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {canRelease && (
        <div className="space-y-3 rounded-xl bg-mist p-4">
          <label className="flex items-start gap-3 text-sm text-ink">
            <input type="checkbox" className="mt-1" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            I have received the property, keys and documents as agreed, and I want to release the payment.
          </label>
          <button
            disabled={pending || !confirmed}
            onClick={async () => {
              const ok = await confirm({
                title: "Release payment?",
                message: "Release the payment to the payee? This cannot be undone.",
                confirmLabel: "Release",
                variant: "danger",
              });
              if (ok) run(() => releasePayment(id));
            }}
            className="rounded-full bg-teal px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            Confirm handover and release payment
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {canAccept && (
          <button disabled={pending} onClick={async () => {
              const ok = await confirm({ title: "Accept agreement?", message: "Accept this agreement?", confirmLabel: "Accept", variant: "primary" });
              if (ok) run(() => acceptAgreement(id));
            }}
            className="rounded-full bg-teal px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            Accept agreement
          </button>
        )}
        {canPay && (
          <button disabled={pending} onClick={() => run(() => startFunding(id))}
            className="rounded-full bg-amber px-6 py-2.5 text-sm font-bold text-navy disabled:opacity-50">
            Pay {totalText}
          </button>
        )}
        {canCancel && (
          <button disabled={pending} onClick={async () => {
              const ok = await confirm({ title: "Cancel transaction?", message: "Cancel this transaction?", confirmLabel: "Cancel", variant: "danger" });
              if (ok) run(() => cancelTrustTransaction(id));
            }}
            className="rounded-full border border-red-300 px-6 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
            Cancel
          </button>
        )}
        {canCancelFunded && (
          <button
            disabled={pending}
            onClick={async () => {
              const ok = await confirm({
                title: "Cancel transaction?",
                message: `${cancelFundedLabel}? The money is refunded in full, including the Floora-Trust fee.`,
                confirmLabel: cancelFundedLabel,
                variant: "danger",
              });
              if (ok) run(() => cancelAfterPayment(id));
            }}
            className="rounded-full border border-red-300 px-6 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {cancelFundedLabel}
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}