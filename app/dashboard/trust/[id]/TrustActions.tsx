"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptAgreement, cancelTrustTransaction, startFunding } from "@/app/trust/actions";

type Props = { id: string; canAccept: boolean; canPay: boolean; canCancel: boolean; totalText: string };

export function TrustActions({ id, canAccept, canPay, canCancel, totalText }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  if (!canAccept && !canPay && !canCancel) return null;

  function run(fn: () => Promise<{ ok: true; url?: string } | { ok: false; error: string }>) {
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
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {canAccept && (
          <button disabled={pending} onClick={() => window.confirm("Accept this agreement?") && run(() => acceptAgreement(id))}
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
          <button disabled={pending} onClick={() => window.confirm("Cancel this transaction?") && run(() => cancelTrustTransaction(id))}
            className="rounded-full border border-red-300 px-6 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
            Cancel
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}