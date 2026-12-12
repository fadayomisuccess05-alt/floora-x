"use client";

import { useState } from "react";
import { formatNaira } from "@/lib/properties/format";

interface ReferralDashboardProps {
  isUnlocked: boolean;
  requirements: any;
  referralCode: string;
  shareUrl: string;
  stats: {
    totalEarned: number;
    verified: number;
    pending: number;
    tierProgress: {
      tier: number;
      current: number;
      needed: number;
      progress: number;
    };
  };
}

export function ReferralDashboard({
  isUnlocked,
  requirements,
  referralCode,
  shareUrl,
  stats,
}: ReferralDashboardProps) {
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Join Floora-X as an Agent",
        text: `Join me on Floora-X! Use my referral code: ${referralCode}`,
        url: shareUrl,
      });
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const handleGenerateCode = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/referrals/generate", { method: "POST" });
      const result = await res.json();
      if (result.ok) {
        window.location.reload();
      } else {
        alert(result.error);
      }
    } catch (err) {
      alert("Failed to generate code. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Referral Program</h1>
        <p className="mt-2 text-ink/75">
          Invite fellow agents to join Floora-X. Unlock ₦5,000 per verified referral.
        </p>
      </div>

      {/* Status Card */}
      <div className={isUnlocked ? "rounded-2xl border border-teal/30 bg-teal/5 p-6" : "rounded-2xl border border-navy/10 bg-white p-6"}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy">
              {isUnlocked ? "🎉 Admin Referral Rewards UNLOCKED!" : "Admin Referral Rewards Locked"}
            </h2>
            <p className="mt-1 text-sm text-ink/70">
              {isUnlocked
                ? "You earn ₦5,000 for every verified agent you refer."
                : "Complete all requirements below to unlock."}
            </p>
          </div>
          {!isUnlocked && (
            <span className="rounded-full bg-amber/10 px-3 py-1 text-sm font-semibold text-amber/80">
              Locked
            </span>
          )}
        </div>

        {/* Progress bars for requirements */}
        <div className="mt-6 space-y-4">
          {Object.entries(requirements).map(([key, req]: any) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-navy capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                <span className="text-ink/60">
                  {typeof req.current === "boolean"
                    ? req.current
                      ? "Verified ✓"
                      : "Not verified"
                    : req.current + " / " + req.required}
                </span>
              </div>
              <div className="h-2 bg-navy/10 rounded-full overflow-hidden">
                <div
                  className={req.met ? "h-full rounded-full bg-teal transition-all" : "h-full rounded-full bg-amber transition-all"}
                  style={{ width: Math.min(100, (req.current / req.required) * 100) + "%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Referral Code & Share */}
      <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-4">
        <h2 className="text-xl font-bold text-navy">Your Referral Code</h2>

        {referralCode ? (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <code className="text-xl font-mono font-bold text-navy tracking-widest bg-navy/5 px-4 py-3 rounded-xl block text-center">
                {referralCode}
              </code>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => copyToClipboard(referralCode)}
                className="rounded-xl border border-navy/10 bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-teal transition"
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
              <button
                onClick={handleShare}
                className="rounded-xl border border-navy/10 bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-teal transition"
              >
                Share
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <p className="text-ink/70">Generate your unique referral code to start inviting agents.</p>
            <button
              onClick={handleGenerateCode}
              disabled={generating}
              className="rounded-full bg-amber px-5 py-2 text-navy font-bold hover:bg-amber/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {generating ? "Generating..." : "Generate Code"}
            </button>
          </div>
        )}

        {referralCode && (
          <p className="text-sm text-ink/60">
            Share your code or link:{" "}
            <code className="bg-navy/5 px-1 rounded">
              {shareUrl}
            </code>
          </p>
        )}
      </div>

      {/* Earnings & Tier Progress */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-navy/10 bg-white p-5 text-center">
          <p className="text-sm text-ink/60">Total Earned</p>
          <p className="mt-1 text-3xl font-bold text-teal">{formatNaira(stats.totalEarned)}</p>
        </div>
        <div className="rounded-2xl border border-navy/10 bg-white p-5 text-center">
          <p className="text-sm text-ink/60">Verified Referrals</p>
          <p className="mt-1 text-3xl font-bold text-navy">{stats.verified}</p>
        </div>
        <div className="rounded-2xl border border-navy/10 bg-white p-5 text-center">
          <p className="text-sm text-ink/60">Pending</p>
          <p className="mt-1 text-3xl font-bold text-amber">{stats.pending}</p>
        </div>
      </div>

      {/* Tier Progress (Hidden Difficulty) */}
      <div className="rounded-2xl border border-navy/10 bg-white p-6">
        <h2 className="text-xl font-bold text-navy">Your Tier Progress</h2>
        <p className="mt-2 text-sm text-ink/70">
          Each tier requires more verified referrals. Progress resets at each tier.
        </p>
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Tier {stats.tierProgress.tier}</span>
            <span className="text-ink/60">{stats.tierProgress.current} / {stats.tierProgress.needed}</span>
          </div>
          <div className="h-3 bg-navy/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal rounded-full transition-all"
              style={{ width: stats.tierProgress.progress * 100 + "%" }}
            />
          </div>
          <p className="mt-2 text-xs text-ink/50">
            Next tier: {Math.ceil(Math.pow(1.5, stats.tierProgress.tier + 1))} verified referrals needed
          </p>
        </div>
      </div>
    </div>
  );
}