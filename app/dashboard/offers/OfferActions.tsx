"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { respondOffer, withdrawOffer } from "@/app/offers/actions";
import { offerRange } from "@/lib/offers/rules";
import { useConfirm } from "@/components/ConfirmDialog";

type Props = { id: string; asking: number; canRespond: boolean; canWithdraw: boolean };
type Res = { ok: true } | { ok: false; error: string };

const field =
  "w-full rounded-lg border border-navy/15 bg-white px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";
const btn = "rounded-full border px-4 py-1.5 text-xs font-semibold disabled:opacity-50";

export function OfferActions({ id, asking, canRespond, canWithdraw }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [counter, setCounter] = useState(false);
  const [price, setPrice] = useState("");
  const [days, setDays] = useState("3");
  const [conditions, setConditions] = useState("");
  const [error, setError] = useState("");
  const confirm = useConfirm();

  function run(fn: () => Promise<Res>) {
    setError("");
    start(async () => {
      const res = await fn();
      if (!res.ok) return setError(res.error);
      setCounter(false);
      router.refresh();
    });
  }

  if (!canRespond && !canWithdraw) return null;

  const digits = price.replace(/\D/g, "");
  const value = digits ? parseInt(digits, 10) : 0;
  const { min, max } = offerRange(asking);

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        {canRespond && (
          <>
            <button
              disabled={pending}
              onClick={async () => {
                const ok = await confirm({ title: "Accept offer?", message: "Accept this offer?", confirmLabel: "Accept", variant: "primary" });
                if (ok) run(() => respondOffer(id, "ACCEPT"));
              }}
              className={`${btn} border-teal bg-teal text-white`}
            >
              Accept
            </button>
            <button disabled={pending} onClick={() => setCounter(!counter)} className={`${btn} border-navy/15 text-navy hover:border-teal`}>
              Counter
            </button>
            <button
              disabled={pending}
              onClick={async () => {
                const ok = await confirm({ title: "Decline offer?", message: "Decline this offer?", confirmLabel: "Decline", variant: "danger" });
                if (ok) run(() => respondOffer(id, "DECLINE"));
              }}
              className={`${btn} border-red-300 text-red-700 hover:bg-red-50`}
            >
              Decline
            </button>
          </>
        )}
        {canWithdraw && (
          <button
            disabled={pending}
            onClick={async () => {
              const ok = await confirm({ title: "Withdraw offer?", message: "Withdraw this offer?", confirmLabel: "Withdraw", variant: "danger" });
              if (ok) run(() => withdrawOffer(id));
            }}
            className={`${btn} border-navy/15 text-navy hover:border-red-300`}
          >
            Withdraw
          </button>
        )}
      </div>

      {counter && (
        <div className="space-y-2 rounded-xl bg-mist p-3">
          <input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Your price (₦)" className={field} />
          <p className="text-xs text-ink/60">
            {value > 0 ? `₦${value.toLocaleString("en-NG")} · ` : ""}Allowed: ₦{min.toLocaleString("en-NG")} to ₦{max.toLocaleString("en-NG")}
          </p>
          <select value={days} onChange={(e) => setDays(e.target.value)} className={field}>
            <option value="1">Open for 1 day</option>
            <option value="3">Open for 3 days</option>
            <option value="7">Open for 7 days</option>
          </select>
          <input value={conditions} onChange={(e) => setConditions(e.target.value)} maxLength={500} placeholder="Optional conditions" className={field} />
          <button
            disabled={pending || value <= 0}
            onClick={() => run(() => respondOffer(id, "COUNTER", value, conditions, parseInt(days, 10)))}
            className={`${btn} border-navy bg-navy text-white`}
          >
            Send counteroffer
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}