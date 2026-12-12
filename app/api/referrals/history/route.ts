import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(["AGENT"]);
    const { searchParams } = new URL(req.url);
    const agentId = searchParams.get("agentId") || user.id;

    // Only allow agents to view their own history (admins can view all)
    if (user.accountType !== "ADMIN" && agentId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const referrals = await db.referral.findMany({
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

    return NextResponse.json(referrals);
  } catch (err) {
    console.error("Referral history fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch referrals" }, { status: 500 });
  }
}