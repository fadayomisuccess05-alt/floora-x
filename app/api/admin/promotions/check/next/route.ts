import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface PromoEligibilityResult {
  isEligible: boolean;
  awardedAt: Date | null;
  months: number;
  promoStatus: string;
  promoCount: number;
}

export async function GET() {
  try {
    // Count active agents who have been awarded promo
    const promoCount = await db.user.count({
      where: {
        accountType: 'AGENT',
        promoStatus: 'AWARDED',
      },
    });

    // Return mock data (real promo count comes from check endpoint with user context)
    return NextResponse.json({
      promoCount,
      isEligible: false,
      awardedAt: null,
      months: 0,
      promoStatus: 'NOT_ELIGIBLE',
    });
  } catch (error) {
    console.error('[promo-check] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
