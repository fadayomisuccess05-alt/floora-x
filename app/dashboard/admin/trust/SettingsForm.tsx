"use client";

import { useState } from "react";
import { saveTrustSettings } from "./action";
import { useConfirm } from "@/components/ConfirmDialog";

type S = {
  clientFeePct: string; sellerFeePct: string; maxAmountNaira: string; agreementHours: string;
  paymentHours: string; confirmationHours: string; evidenceDays: string; decisionDays: string;
};

const box =
  "w-full rounded-lg border border-navy/15 bg-white px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

export function SettingsForm({ initial }: { initial: S }) {
  const [s, setS] = useState<S>(initial);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  const input = (key: keyof S, label: string, hint?: string) => (
    <label className="block text-sm font-semibold text-navy">
      {label}
      <input className={`${box} mt-1 font-normal`} inputMode="decimal" value={s[key]} onChange={(e) => setS({ ...s, [key]: e.target.value })} />
      {hint && <span className="mt-1 block text-xs font-normal text-ink/60">{hint}</span>}
    </label>
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const ok = await confirm({
      title: "Save settings?",
      message: "Save these settings? They apply to new transactions immediately.",
      confirmLabel: "Save",
      variant: "primary",
    });
    if (!ok) return;
    setMsg("");
    setError("");
    setBusy(true);
    const res = await saveTrustSettings({
      clientFeePct: parseFloat(s.clientFeePct),
      sellerFeePct: parseFloat(s.sellerFeePct),
      maxAmountNaira: parseInt(s.maxAmountNaira, 10),
      agreementHours: parseInt(s.agreementHours, 10),
      paymentHours: parseInt(s.paymentHours, 10),
      confirmationHours: parseInt(s.confirmationHours, 10),
      evidenceDays: parseInt(s.evidenceDays, 10),
      decisionDays: parseInt(s.decisionDays, 10),
    });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setMsg("Saved.");
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-navy/10 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {input("clientFeePct", "Client fee (%)", "Added on top of the protected amount")}
        {input("sellerFeePct", "Payee fee (%)", "Deducted from the payee's payout")}
        {input("maxAmountNaira", "Maximum protected amount (₦)", "Per transaction")}
        {input("agreementHours", "Time to accept the agreement (hours)")}
        {input("paymentHours", "Time to pay after agreement (hours)")}
        {input("confirmationHours", "Client confirmation window (hours)", "Used in the next update")}
        {input("evidenceDays", "Evidence period for disputes (days)", "Used in the next update")}
        {input("decisionDays", "Admin decision target (days)", "Used in the next update")}
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {msg && <p className="text-sm font-semibold text-teal">{msg}</p>}
      <button type="submit" disabled={busy} className="rounded-full bg-navy px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50">
        {busy ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}