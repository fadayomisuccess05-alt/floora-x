// Pure utility functions for referral calculations
// Can be imported by both Server Components and Server Actions
// NO "use server" directive — these are plain TypeScript functions

/**
 * Calculate the referral threshold for a given tier
 * Tier 0: 1, Tier 1: 2, Tier 2: 3, Tier 3: 5, Tier 4: 8, etc.
 * Formula: ceil(1.5^tier)
 */
export function getTierThreshold(tier: number): number {
  return Math.ceil(Math.pow(1.5, tier));
}

/**
 * Calculate current tier based on total verified referrals
 */
export function calculateTier(verifiedReferrals: number): number {
  let tier = 0;
  let total = 0;
  while (total + getTierThreshold(tier) <= verifiedReferrals) {
    total += getTierThreshold(tier);
    tier++;
  }
  return tier;
}

/**
 * Get progress within current tier
 * Returns { current: number, needed: number, progress: 0-1 }
 */
export function getTierProgress(verifiedReferrals: number): {
  tier: number;
  current: number;
  needed: number;
  progress: number;
} {
  const tier = calculateTier(verifiedReferrals);
  let totalBeforeTier = 0;
  for (let t = 0; t < tier; t++) {
    totalBeforeTier += getTierThreshold(t);
  }
  const current = verifiedReferrals - totalBeforeTier;
  const needed = getTierThreshold(tier);
  return { tier, current, needed, progress: current / needed };
}

// Format: AGT-XXXXXX (6 alphanumeric chars)
export function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No confusing chars
  const bytes = require("node:crypto").randomBytes(6);
  let code = "AGT-";
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}