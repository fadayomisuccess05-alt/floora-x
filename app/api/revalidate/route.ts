import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const tag = request.nextUrl.searchParams.get("tag") || "blog";

  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || !secret) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  // Timing-safe comparison to prevent timing attacks
  const a = Buffer.from(expected);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  // @ts-ignore - Next.js 16 type def mismatch
  revalidateTag(tag);

  return NextResponse.json({ revalidated: true, tag, now: Date.now() });
}