import { requireUser } from "@/lib/auth/server";
import { getReferralStats } from "@/lib/referrals";
import { getTierThreshold } from "@/lib/referrals/utils";
import { formatNaira } from "@/lib/properties/format";
import { ReferralHistoryTable } from "./ReferralHistory";
import { ReferralDashboard } from "./ReferralDashboard";

export const metadata = {
  title: "Referral Program - Floora-X",
  description: "Invite agents, unlock admin referral rewards",
};

export default async function ReferralsPage() {
  const user = await requireUser(["AGENT"]);
  const stats = await getReferralStats(user.id);
  const isUnlocked = stats.isUnlocked;
  const tierProgress = stats.tierProgress;

  // Create referral code if needed
  let referralCode = "";
  const existingReferral = await getAgentReferralCode(user.id);
  if (existingReferral) {
    referralCode = existingReferral;
  }

  const shareUrl = referralCode ? (typeof window !== "undefined" ? window.location.origin : "") + "/register?ref=" + referralCode : "";

  return (
    <>
      <ReferralDashboard
        isUnlocked={isUnlocked}
        requirements={stats.requirements}
        referralCode={referralCode}
        shareUrl={shareUrl}
        stats={{
          totalEarned: stats.totalEarned,
          verified: stats.verified,
          pending: stats.pending,
          tierProgress,
        }}
      />
      {/* Referral History */}
      <div className="rounded-2xl border border-navy/10 bg-white">
        <div className="p-5 border-b border-navy/10">
          <h2 className="text-xl font-bold text-navy">Referral History</h2>
        </div>
        <div className="p-5">
          <ReferralHistoryTable agentId={user.id} />
        </div>
      </div>
    </>
  );
}

async function getAgentReferralCode(agentId: string): Promise<string | null> {
  const { db } = await import("@/lib/db");
  const referral = await db.referral.findFirst({
    where: { referrerId: agentId, type: "AGENT_TO_ADMIN" },
    orderBy: { createdAt: "desc" },
    select: { referralCode: true },
  });
  return referral?.referralCode ?? null;
}