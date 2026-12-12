"use client";

import { useState } from "react";
import { formatNaira } from "@/lib/properties/format";

interface Referral {
  id: string;
  referralCode: string;
  status: string;
  referredEmail?: string;
  referredPhone?: string;
  createdAt: string;
  qualifiedAt?: string;
  rewardedAt?: string;
  rewardAmount?: number;
  referred?: {
    id: string;
    fullName: string;
    email: string;
    accountType: string;
    createdAt: string;
  };
}

interface ReferralHistoryTableProps {
  agentId: string;
}

export function ReferralHistoryTable({ agentId }: ReferralHistoryTableProps) {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchReferrals() {
    try {
      const res = await fetch(`/api/referrals/history?agentId=${agentId}`);
      if (res.ok) {
        const data = await res.json();
        setReferrals(data);
      }
    } catch (err) {
      console.error("Failed to fetch referrals:", err);
    } finally {
      setLoading(false);
    }
  }

  // Fetch on mount
  if (typeof window !== "undefined") {
    fetchReferrals();
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber/10 text-amber/80",
      REGISTERED: "bg-teal/10 text-teal/80",
      VERIFIED: "bg-blue/10 text-blue/80",
      QUALIFIED: "bg-purple/10 text-purple/80",
      REWARDED: "bg-green/10 text-green/80",
    };
    return styles[status] || "bg-gray/10 text-gray/80";
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-ink/60">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-teal border-t-transparent" />
        <p className="mt-2">Loading referral history...</p>
      </div>
    );
  }

  if (referrals.length === 0) {
    return (
      <div className="p-8 text-center text-ink/60">
        <p className="text-lg font-medium text-navy">No referrals yet</p>
        <p className="mt-1 text-sm">Share your referral code to start earning</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold uppercase text-ink/50 border-b border-navy/10">
            <th className="pb-3 pr-4">Referred</th>
            <th className="pb-3 pr-4">Type</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3 pr-4">Invited</th>
            <th className="pb-3 pr-4">Verified</th>
            <th className="pb-3 pr-4">Reward</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/5">
          {referrals.map((r) => (
            <tr key={r.id} className="hover:bg-navy/5">
              <td className="py-3 pr-4">
                <div>
                  <p className="font-medium text-navy">{r.referred?.fullName || "Pending registration"}</p>
                  <p className="text-xs text-ink/50">{r.referred?.email || r.referredEmail || r.referredPhone || "—"}</p>
                </div>
              </td>
              <td className="py-3 pr-4">
                <span className="capitalize text-ink/70">{r.referred?.accountType?.toLowerCase() || "agent"}</span>
              </td>
              <td className="py-3 pr-4">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${getStatusBadge(r.status)}`}>
                  {r.status}
                </span>
              </td>
              <td className="py-3 pr-4 text-ink/60">{formatDate(r.createdAt)}</td>
              <td className="py-3 pr-4 text-ink/60">{formatDate(r.qualifiedAt)}</td>
              <td className="py-3 pr-4">
                {r.status === "REWARDED" ? (
                  <span className="font-semibold text-teal">{formatNaira(r.rewardAmount || 5000)}</span>
                ) : r.status === "VERIFIED" || r.status === "QUALIFIED" ? (
                  <span className="font-semibold text-amber">₦5,000 pending</span>
                ) : (
                  <span className="text-ink/50">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}