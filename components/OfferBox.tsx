"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { makeOffer } from "@/app/offers/actions";
import { offerRange } from "@/lib/offers/rules";

type Props = {
  propertyId: string;
  mode: "guest" | "own" | "admin" | "ready" | "open";
  asking: number;
  askingText: string;
  openText?: string;
};

const field =
  "w-full rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

export function OfferBox({ propertyId, mode, asking, askingText, openText }: Props) {
  const router = useRouter();
  const [price, setPrice] = useState("");
  const [days, setDays] = useState("3");
  const [conditions, setConditions] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (mode === "own" || mode === "admin") return null;

  if (mode === "guest") {
    return (
      <div className="space-y-2 border-t border-navy/10 pt-4 text-sm text-ink/80">
        <p className="font-semibold text-navy">Make an offer</p>
        <p>Log in to propose a price.</p>
        <Link href="/login" className="inline-block rounded-full bg-navy px-4 py-2 text-xs font-bold text-white">Log in</Link>
      </div>
    );
  }

  if (mode === "open" || done) {
    return (
      <div className="space-y-2 border-t border-navy/10 pt-4 text-sm text-ink/80">
        <p className="font-semibold text-navy">Your offer</p>
        <p>{done ? "Offer sent. You will be notified when the owner responds." : openText}</p>
        <Link href="/dashboard/offers" className="font-semibold text-teal hover:underline">View my offers</Link>
      </div>
    );
  }

  const digits = price.replace(/\D/g, "");
  const value = digits ? parseInt(digits, 10) : 0;
  const { min, max } = offerRange(asking);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await makeOffer(propertyId, value, conditions, parseInt(days, 10));
    setBusy(false);
    if (!res.ok) {
      if (res.needsLogin) return router.push("/login");
      return setError(res.error);
    }
    setDone(true);
  }

  return (
    <form onSubmit={send} className="space-y-3 border-t border-navy/10 pt-4">
      <p className="text-sm font-semibold text-navy">Make an offer</p>
      <p className="text-xs text-ink/60">
        Asking: {askingText}. Offers between ₦{min.toLocaleString("en-NG")} and ₦{max.toLocaleString("en-NG")}.
      </p>
      <div>
        <input
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Your offer (₦)"
          className={field}
          aria-label="Your offer in naira"
        />
        {value > 0 && <p className="mt-1 text-xs text-ink/60">₦{value.toLocaleString("en-NG")}</p>}
      </div>
      <select value={days} onChange={(e) => setDays(e.target.value)} className={field} aria-label="Offer stays open for">
        <option value="1">Open for 1 day</option>
        <option value="3">Open for 3 days</option>
        <option value="7">Open for 7 days</option>
      </select>
      <textarea
        value={conditions}
        onChange={(e) => setConditions(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Optional conditions (for example, payment plan or move-in date)"
        className={field}
      />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy || value <= 0}
        className="w-full rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy hover:bg-navy hover:text-white disabled:opacity-50"
      >
        {busy ? "Sending..." : "Send offer"}
      </button>
    </form>
  );
}