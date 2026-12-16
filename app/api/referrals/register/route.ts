import { NextRequest, NextResponse } from "next/server";
import { processReferralRegistration } from "@/lib/referrals";
import { requireUser } from "@/lib/auth/server";

export async function POST(req: NextRequest) {
  try {
    await requireUser(['AGENT']); // Only agents can register referrals

    const { referralCode, userId, accountType } = await req.json();

    if (!referralCode || !userId || !accountType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await processReferralRegistration(referralCode, userId, accountType);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Referral registration error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}