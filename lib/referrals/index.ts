"use server";

import { db } from "@/lib/db";
import { isEnabled } from "@/lib/flags";
import {
  getTierThreshold,
  calculateTier,
  getTierProgress,
  generateReferralCode,
} from "./utils";

/**
 * Check if referrals feature is enabled
 */
export async function isReferralsEnabled(): Promise<boolean> {
  return isEnabled("referrals_enabled");
}

/**
 * Create a new referral invite (agent → admin unlock)
 */
export async function createAgentReferral(
  referrerId: string,
  referredEmail?: string,
  referredPhone?: string,
): Promise<{ ok: true; referralCode: string } | { ok: false; error: string }> {
  const enabled = await isReferralsEnabled();
  if (!enabled) return { ok: false, error: "Referral program is not active" };

  const referrer = await db.user.findUnique({
    where: { id: referrerId },
    select: { accountType: true },
  });
  if (!referrer || referrer.accountType !== "AGENT") {
    return {
      ok: false,
      error: "Only agents can create admin unlock referrals",
    };
  }

  // Check if referrer already has a pending/active referral code for this type
  const existing = await db.referral.findFirst({
    where: {
      referrerId,
      type: "AGENT_TO_ADMIN",
      status: { in: ["PENDING", "REGISTERED", "VERIFIED"] },
    },
  });
  if (existing) {
    return { ok: true, referralCode: existing.referralCode };
  }

  let referralCode: string;
  let attempts = 0;
  do {
    referralCode = generateReferralCode();
    const exists = await db.referral.findUnique({ where: { referralCode } });
    if (!exists) break;
    attempts++;
  } while (attempts < 10);

  if (attempts >= 10) {
    return { ok: false, error: "Could not generate unique code. Try again." };
  }

  await db.referral.create({
    data: {
      referrerId,
      type: "AGENT_TO_ADMIN",
      referralCode,
      referredEmail: referredEmail?.toLowerCase() ?? null,
      referredPhone: referredPhone?.trim() ?? null,
      status: "PENDING",
    },
  });

  // Initialize admin progress tracker if not exists
  await db.adminReferralProgress.upsert({
    where: { userId: referrerId },
    create: { userId: referrerId },
    update: {},
  });

  return { ok: true, referralCode };
}

/**
 * Get referral progress for an agent (admin unlock tracker)
 */
export async function getAgentReferralProgress(agentId: string) {
  const progress = await db.adminReferralProgress.findUnique({
    where: { userId: agentId },
  });

  if (!progress) {
    return {
      propertiesAdded: 0,
      agentsInvited: 0,
      agentsVerified: 0,
      clientsVerified: 0,
      profileVerified: false,
      unlockedAt: null,
      currentTier: 0,
      nextRewardThreshold: 1,
      isUnlocked: false,
      requirements: {
        properties: { current: 0, required: 4, met: false },
        agentsInvited: { current: 0, required: 2, met: false },
        agentsVerified: { current: 0, required: 2, met: false },
        clientsVerified: { current: 0, required: 10, met: false },
        profileVerified: { current: false, required: true, met: false },
      },
    };
  }

  // Get actual counts
  const [propertiesCount, referrals] = await Promise.all([
    db.property.count({
      where: {
        postedById: agentId,
        listingStatus: { in: ["PUBLISHED", "RESERVED", "SOLD", "RENTED"] },
      },
    }),
    db.referral.findMany({
      where: { referrerId: agentId, type: "AGENT_TO_ADMIN" },
      include: { referred: { select: { id: true, accountType: true } } },
    }),
  ]);

  const agentsInvited = referrals.filter(
    (r) => r.referred?.accountType === "AGENT",
  ).length;
  const agentsVerified = referrals.filter(
    (r) => r.referred?.accountType === "AGENT" && r.status === "VERIFIED",
  ).length;
  const clientsVerified = referrals.filter(
    (r) => r.referred?.accountType === "CLIENT" && r.status === "VERIFIED",
  ).length;

  // Check if profile is NIN verified
  const verification = await db.verification.findFirst({
    where: { userId: agentId, type: "NIN", status: "VERIFIED" },
  });

  const profileVerified = !!verification;
  const requirements = {
    properties: {
      current: propertiesCount,
      required: 4,
      met: propertiesCount >= 4,
    },
    agentsInvited: {
      current: agentsInvited,
      required: 2,
      met: agentsInvited >= 2,
    },
    agentsVerified: {
      current: agentsVerified,
      required: 2,
      met: agentsVerified >= 2,
    },
    clientsVerified: {
      current: clientsVerified,
      required: 10,
      met: clientsVerified >= 10,
    },
    profileVerified: {
      current: profileVerified,
      required: true,
      met: profileVerified,
    },
  };

  const allMet = Object.values(requirements).every((r) => r.met);
  const isUnlocked = progress.unlockedAt !== null || allMet;

  // If all requirements met but not yet unlocked, unlock now
  if (allMet && !progress.unlockedAt) {
    await db.adminReferralProgress.update({
      where: { userId: agentId },
      data: { unlockedAt: new Date() },
    });
  }

  return {
    ...progress,
    propertiesAdded: propertiesCount,
    agentsInvited,
    agentsVerified,
    clientsVerified,
    profileVerified,
    isUnlocked,
    requirements,
  };
}

/**
 * Get referral history for an agent
 */
export async function getAgentReferrals(agentId: string) {
  return db.referral.findMany({
    where: { referrerId: agentId, type: "AGENT_TO_ADMIN" },
    orderBy: { createdAt: "desc" },
    include: {
      referred: {
        select: {
          id: true,
          fullName: true,
          email: true,
          accountType: true,
          createdAt: true,
        },
      },
    },
  });
}

/**
 * Process referral when a new user registers with a referral code
 */
export async function processReferralRegistration(
  referralCode: string,
  newUserId: string,
  newUserAccountType: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const referral = await db.referral.findUnique({
    where: { referralCode },
    include: { referrer: { select: { id: true, accountType: true } } },
  });

  if (!referral) return { ok: false, error: "Invalid referral code" };
  if (referral.status !== "PENDING")
    return { ok: false, error: "Referral code already used" };
  if (referral.referrer.accountType !== "AGENT")
    return { ok: false, error: "Invalid referrer" };

  // Only allow AGENT_TO_ADMIN type
  if (referral.type !== "AGENT_TO_ADMIN") {
    return { ok: false, error: "This referral type is not active" };
  }

  // Update referral
  await db.referral.update({
    where: { id: referral.id },
    data: {
      referredId: newUserId,
      status: "REGISTERED",
    },
  });

  // Update admin progress tracker
  const progress = await db.adminReferralProgress.findUnique({
    where: { userId: referral.referrerId },
  });

  if (progress) {
    if (newUserAccountType === "AGENT") {
      await db.adminReferralProgress.update({
        where: { userId: referral.referrerId },
        data: { agentsInvited: { increment: 1 } },
      });
    } else if (newUserAccountType === "CLIENT") {
      await db.adminReferralProgress.update({
        where: { userId: referral.referrerId },
        data: { clientsVerified: { increment: 1 } },
      });
    }
  }

  return { ok: true };
}

/**
 * Process referral when a user gets NIN verified
 */
export async function processReferralVerification(
  userId: string,
): Promise<void> {
  // Find referrals where this user was referred
  const referrals = await db.referral.findMany({
    where: { referredId: userId, status: "REGISTERED" },
  });

  for (const referral of referrals) {
    await db.referral.update({
      where: { id: referral.id },
      data: { status: "VERIFIED", qualifiedAt: new Date() },
    });

    // Update admin progress tracker
    const progress = await db.adminReferralProgress.findUnique({
      where: { userId: referral.referrerId },
    });

    if (progress) {
      const referredUser = await db.user.findUnique({
        where: { id: userId },
        select: { accountType: true },
      });

      if (referredUser?.accountType === "AGENT") {
        await db.adminReferralProgress.update({
          where: { userId: referral.referrerId },
          data: { agentsVerified: { increment: 1 } },
        });
      } else if (referredUser?.accountType === "CLIENT") {
        await db.adminReferralProgress.update({
          where: { userId: referral.referrerId },
          data: { clientsVerified: { increment: 1 } },
        });
      }
    }

    // Check if referrer's profile is now verified (for their own unlock)
    const referrerVerification = await db.verification.findFirst({
      where: { userId: referral.referrerId, type: "NIN", status: "VERIFIED" },
    });

    if (referrerVerification) {
      await db.adminReferralProgress.update({
        where: { userId: referral.referrerId },
        data: { profileVerified: true },
      });
    }
  }
}

/**
 * Check and award referral rewards (₦5,000 per qualified referral)
 * Called after admin unlock or periodically
 */
export async function checkAndAwardReferralRewards(agentId: string): Promise<{
  awarded: number;
  totalAmount: number;
}> {
  const progress = await db.adminReferralProgress.findUnique({
    where: { userId: agentId },
  });
  if (!progress || !progress.unlockedAt) {
    return { awarded: 0, totalAmount: 0 };
  }

  const REWARD_PER_REFERRAL = 5000; // ₦5,000

  // Get all VERIFIED referrals that haven't been rewarded
  const qualifiedReferrals = await db.referral.findMany({
    where: {
      referrerId: agentId,
      type: "AGENT_TO_ADMIN",
      status: "VERIFIED",
      rewardedAt: null,
    },
  });

  let awarded = 0;
  let totalAmount = 0;

  for (const referral of qualifiedReferrals) {
    // Award reward (create wallet credit, payment record, etc.)
    // For now, just mark as rewarded
    await db.referral.update({
      where: { id: referral.id },
      data: {
        status: "REWARDED",
        rewardedAt: new Date(),
        rewardAmount: REWARD_PER_REFERRAL,
      },
    });

    // TODO: Actually credit ₦5,000 to agent's wallet/promo-points
    // This would integrate with the points/wallet system

    awarded++;
    totalAmount += REWARD_PER_REFERRAL;
  }

  // Update tier progression
  const verifiedCount = await db.referral.count({
    where: {
      referrerId: agentId,
      type: "AGENT_TO_ADMIN",
      status: { in: ["VERIFIED", "REWARDED"] },
    },
  });

  const newTier = calculateTier(verifiedCount);
  if (newTier > progress.currentTier) {
    await db.adminReferralProgress.update({
      where: { userId: agentId },
      data: {
        currentTier: newTier,
        nextRewardThreshold: getTierThreshold(newTier),
      },
    });
  }

  return { awarded, totalAmount };
}

/**
 * Get referral stats for display
 */
export async function getReferralStats(agentId: string) {
  const [referrals, progress] = await Promise.all([
    getAgentReferrals(agentId),
    getAgentReferralProgress(agentId),
  ]);

  const verified = referrals.filter(
    (r) => r.status === "VERIFIED" || r.status === "REWARDED",
  ).length;
  const rewarded = referrals.filter((r) => r.status === "REWARDED").length;
  const pending = referrals.filter(
    (r) => r.status === "PENDING" || r.status === "REGISTERED",
  ).length;

  const tierProgress = getTierProgress(verified);

  return {
    totalReferrals: referrals.length,
    verified,
    rewarded,
    pending,
    totalEarned: rewarded * 5000,
    ...progress,
    tierProgress,
  };
}
