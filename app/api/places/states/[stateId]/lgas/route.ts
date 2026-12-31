import { NextResponse } from "next/server";
import { getLGAs } from "@/lib/toneflix-places";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ stateId: string }> }
) {
  try {
    const { stateId } = await params;
    console.log(`[Places API] Fetching LGAs for stateId: ${stateId}`);
    const lgas = await getLGAs(stateId);
    console.log(`[Places API] LGAs fetched for stateId ${stateId}: ${lgas.length} items`);
    return NextResponse.json({ lgas });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch LGAs";
    console.error(`[Places API] Failed to fetch LGAs for stateId ${(await params).stateId}:`, message);

    // Determine appropriate status code based on error type
    let status = 500;
    if (message.includes("API key")) status = 401;
    else if (message.includes("rate limit")) status = 429;
    else if (message.includes("unavailable")) status = 503;

    return NextResponse.json(
      { error: message, lgas: [] },
      { status }
    );
  }
}