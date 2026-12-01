"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeTestFunding } from "@/app/trust/actions";

export function FakePay({ reference }: { reference: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function go(succeed: boolean) {
    setError("");
    start(async () => {
      const res = await completeTestFunding(reference, succeed);
      if (!res.ok) return setError(res.error);
      router.push(`/dashboard/trust/${res.id}`);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} onClick={() => go(true)} className="rounded-full bg-teal px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50">
          Simulate successful payment
        </button>
        <button disabled={pending} onClick={() => go(false)} className="rounded-full border border-red-300 px-6 py-2.5 text-sm font-semibold text-red-700 disabled:opacity-50">
          Simulate failed payment
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}