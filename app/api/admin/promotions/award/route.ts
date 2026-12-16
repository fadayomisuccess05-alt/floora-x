import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/server';
import { z } from 'zod';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ParamSchema = z.object({
  agentId: z.string().uuid(),
});

export async function POST(req: Request) {
  try {
    await requireUser(['ADMIN']);

    const body = ParamSchema.parse(await req.json());

    const agent = await db.user.findUnique({
      where: { id: body.agentId },
      select: {
        id: true,
        accountType: true,
        accountStatus: true,
        promoEligibleAt: true,
        promoAwardedAt: true,
        promoMonths: true,
        promoStatus: true,
        createdAt: true,
        agentProfile: true,
      },
    });

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    if (agent.accountType !== 'AGENT') {
      return NextResponse.json(
        { error: 'User is not an agent' },
        { status: 400 }
      );
    }

    if (agent.accountStatus !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Agent account is not active' },
        { status: 400 }
      );
    }

    if (agent.promoStatus === 'AWARDED') {
      return NextResponse.json({
        success: true,
        alreadyAwarded: true,
        awardedAt: agent.promoAwardedAt,
        months: agent.promoMonths,
      });
    }

    // Count how many agents have already been awarded
    const validPromoCount = await db.user.count({
      where: {
        accountType: 'AGENT',
        promoStatus: 'AWARDED',
      },
    });

    if (validPromoCount >= 50) {
      return NextResponse.json({
        success: false,
        eligibleCount: validPromoCount,
        reason: 'Reached limit: 50 agents',
      });
    }

    // Determine if this agent should be eligible (first 50 after valid ones)
    const isEligible = validPromoCount < 50;

    if (!isEligible) {
      return NextResponse.json({
        success: false,
        eligibleCount: validPromoCount,
        reason: 'Not in top 50',
      });
    }

    // Store eligibility timestamp (when they would have been covered by the promo)
    const promoEligibleAt = new Date();

    // Calculate promo duration: 3 months from now (since this is for NEW registrations)
    const promoMonths = 3;
    const promoAwardedAt = new Date();
    promoAwardedAt.setMonth(promoAwardedAt.getMonth() + promoMonths);

    // Check for existing premium subscription and extend it if applicable
    // (Simple handling: just record the promo period - actual premium logic would check existing subs)

    await db.user.update({
      where: { id: body.agentId },
      data: {
        promoEligibleAt,
        promoAwardedAt,
        promoMonths,
        promoStatus: 'AWARDED',
      },
    });

    // Create audit log
    await db.auditLog.create({
      data: {
        actorId: agent.id,
        action: 'PROMO_AWARDED',
        entityType: 'USER',
        entityId: agent.id,
        previousValues: {
          promoStatus: agent.promoStatus,
          promoAwardedAt: agent.promoAwardedAt,
          promoMonths: agent.promoMonths,
        },
        newValues: {
          promoStatus: 'AWARDED',
          promoAwardedAt,
          promoMonths,
        },
      },
    });

    return NextResponse.json({
      success: true,
      awardedAt: promoAwardedAt,
      months: promoMonths,
    });
  } catch (error) {
    console.error('[promo-award] Error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}