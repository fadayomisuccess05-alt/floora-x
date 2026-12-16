import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireUser(['ADMIN']);
  try {
    // Get total active agents
    const totalAgents = await db.user.count({
      where: { accountType: 'AGENT' },
    });

    // Get agents who have promo awarded
    const promoAwarded = await db.user.count({
      where: {
        accountType: 'AGENT',
        promoStatus: 'AWARDED',
      },
    });

    // Get agents who become eligible in the last N days (potential new signups)
    const eligiblePotential = await db.user.count({
      where: {
        accountType: 'AGENT',
        promoStatus: 'NOT_ELIGIBLE',
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    });

    // Get breakdown by PromoStatus
    const statusBreakdown = await db.user.groupBy({
      by: ['promoStatus'],
      where: {
        accountType: 'AGENT',
      },
      _count: {
        _all: true,
      },
    });

    const stats = statusBreakdown.map((s) => ({
      status: s.promoStatus,
      count: s._count._all,
    }));

    return NextResponse.json({
      totalAgents,
      promoAwarded,
      promoRemaining: Math.max(0, 50 - promoAwarded),
      eligiblePotential,
      stats,
    });
  } catch (error) {
    console.error('[promo-stats] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
