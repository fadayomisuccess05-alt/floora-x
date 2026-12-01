"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrustTransaction } from "@/app/trust/actions";

const field =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

export function NewTrustForm({ offerId, min, max }: { offerId: string; min: string; max: string }) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [extra, setExtra] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await createTrustTransaction(offerId, date, extra);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push(`/dashboard/trust/${res.id}`);
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-navy/10 bg-white p-6">
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">Expected handover or completion date</label>
        <input type="date" required min={min} max={max} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">Extra conditions (optional)</label>
        <textarea rows={3} maxLength={500} value={extra} onChange={(e) => setExtra(e.target.value)} className={field} placeholder="For example: keys, documents or repairs to be handed over" />
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy || !date} className="rounded-full bg-amber px-6 py-3 font-bold text-navy disabled:opacity-60">
        {busy ? "Creating..." : "Create agreement"}
      </button>
    </form>
  );
}