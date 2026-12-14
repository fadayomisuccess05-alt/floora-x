'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AgentPromoBanner } from "@/components/AgentPromoBanner";

export default function AgentDashboard() {
  const [bannerClosed, setBannerClosed] = useState(false);
  const [lozengesPresent, setLozengesPresent] = useState(false);

  useEffect(() => {
    setLozengesPresent('lozenges' in document.documentElement.dataset);
  }, []);

  return (
    <>
      {!bannerClosed && !lozengesPresent && (
        <AgentPromoBanner />
      )}
      <div className="space-y-6">
        <h1 className="text-2xl font-bold md:text-3xl">Agent Dashboard</h1>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/dashboard/properties"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">My Listings</h3>
            <p className="text-sm text-ink/70">Manage and publish your property listings</p>
          </Link>

          <Link
            href="/dashboard/properties/new"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">Add Property</h3>
            <p className="text-sm text-ink/70">Create a new property listing</p>
          </Link>

          <Link
            href="/dashboard/referrals"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">Referral Program</h3>
            <p className="text-sm text-ink/70">Earn rewards for successful referrals</p>
          </Link>

          <Link
            href="/dashboard/inspections"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">Inspections</h3>
            <p className="text-sm text-ink/70">View and manage inspection requests</p>
          </Link>

          <Link
            href="/dashboard/offers"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">Offers</h3>
            <p className="text-sm text-ink/70">Review property offers from clients</p>
          </Link>

          <Link
            href="/dashboard/trust"
            className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-teal hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-navy">Floora-Trust</h3>
            <p className="text-sm text-ink/70">Secure transactions and agreements</p>
          </Link>
        </div>
      </div>
    </>
  );
}
