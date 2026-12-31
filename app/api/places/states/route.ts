import { NextResponse } from "next/server";
import { getStates } from "@/lib/toneflix-places";

export async function GET() {
  try {
    console.log("[Places API] Fetching all states");
    const states = await getStates();
    console.log(`[Places API] States fetched: ${states.length} items`);
    return NextResponse.json({ states });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch states";
    console.error("[Places API] Failed to fetch states:", message);

    let status = 500;
    if (message.includes("API key")) status = 401;
    else if (message.includes("rate limit")) status = 429;
    else if (message.includes("unavailable")) status = 503;

    return NextResponse.json(
      { error: message, states: [] },
      { status }
    );
  }
}