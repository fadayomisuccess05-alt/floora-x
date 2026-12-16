import { NextRequest, NextResponse } from "next/server";
import { processReferralVerification } from "@/lib/referrals";
import { requireUser } from "@/lib/auth/server";

export async function POST(req: NextRequest) {
  try {
    await requireUser(['AGENT']); // Only agents can verify referrals

    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    await processReferralVerification(userId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Referral verification error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}