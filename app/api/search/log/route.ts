import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SearchLogSchema = z.object({
  keyword: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  category: z.string().max(100).optional(),
  propertyType: z.string().max(100).optional(),
  transactionType: z.enum(['FOR_SALE', 'FOR_RENT', 'SHORT_TERM', 'LEASE']).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  bedrooms: z.coerce.number().int().positive().optional(),
  matchCount: z.coerce.number().int().nonnegative().default(0),
  hasResults: z.boolean().default(false),
  sessionId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = SearchLogSchema.parse(await req.json());

    // Get user if authenticated (optional)
    // We don't require auth for search logging - can be anonymous

    await db.propertySearch.create({
      data: {
        keyword: body.keyword,
        location: body.location,
        category: body.category,
        propertyType: body.propertyType,
        transactionType: body.transactionType,
        minPrice: body.minPrice ? BigInt(body.minPrice) : null,
        maxPrice: body.maxPrice ? BigInt(body.maxPrice) : null,
        bedrooms: body.bedrooms,
        matchCount: body.matchCount,
        hasResults: body.hasResults,
        sessionId: body.sessionId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[search-log] Error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }
    // Don't fail the search if logging fails - just log and continue
    return NextResponse.json({ success: true });
  }
}
