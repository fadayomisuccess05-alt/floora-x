import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/server";
import { createAgentReferral } from "@/lib/referrals";

export async function POST() {
  try {
    const user = await requireUser(["AGENT"]);
    const result = await createAgentReferral(user.id);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Generate referral code error:", err);
    return NextResponse.json({ ok: false, error: "Failed to generate code" }, { status: 500 });
  }
}