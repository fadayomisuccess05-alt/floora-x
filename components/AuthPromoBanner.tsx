"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function AuthPromoBanner() {
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;

  if (isLoggedIn) {
    return null;
  }

  return (
    <section className="px-4 pb-24">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-navy-2 p-10 text-white md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold !text-white md:text-3xl">
            Own or manage property?
          </h2>
          <p className="mt-2 max-w-md text-white/75">
            List for free as a landlord, or grow your business as an agent or
            agency.
          </p>
        </div>
        <Link
          href="/register"
          className="rounded-full bg-amber px-8 py-3 font-bold text-navy transition-transform hover:scale-[1.03]"
        >
          Create your account
        </Link>
      </div>
    </section>
  );
}