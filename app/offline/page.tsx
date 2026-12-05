"use client";

import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-4">
        <div className="text-6xl" aria-hidden="true">📡</div>
        <h1 className="text-2xl font-bold text-navy">You're offline</h1>
        <p className="text-ink/70">
          Floora-X needs an internet connection to load fresh listings. Check
          your connection and try again — pages you've already visited may
          still be available from cache.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy/90"
          >
            Go home
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full border border-navy/15 px-5 py-2.5 text-sm font-bold text-navy transition hover:border-teal"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
