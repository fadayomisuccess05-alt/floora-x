"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteListing } from "./delete-actions";

export function DeleteListingButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function run() {
    setError("");
    start(async () => {
      const r = await adminDeleteListing(id);
      if (!r.ok) {
        setError(r.error);
        setConfirming(false);
        return;
      }
      router.refresh();
    });
  }

  if (!confirming) {
    return (
      <span className="inline-flex flex-col">
        <button
          type="button"
          onClick={() => { setError(""); setConfirming(true); }}
          className="text-left text-xs font-semibold text-red-600 hover:underline"
        >
          Delete
        </button>
        {error && <span className="mt-1 max-w-md text-xs text-red-600">{error}</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-xs">
      <span className="text-ink/75">Delete &ldquo;{title.length > 40 ? title.slice(0, 40) + "…" : title}&rdquo; permanently?</span>
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className="rounded-full bg-red-600 px-3 py-1 font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Deleting..." : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="font-semibold text-ink/70 hover:underline"
      >
        Cancel
      </button>
    </span>
  );
}
