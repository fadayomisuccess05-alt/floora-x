import { NextResponse } from "next/server";
import { getCities, getLGAs } from "@/lib/toneflix-places";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ stateId: string }> }
) {
  try {
    const { stateId } = await params;
    const { searchParams } = new URL(request.url);
    const lgaIdentifier = searchParams.get("lga_id");

    if (!lgaIdentifier) {
      return NextResponse.json(
        { error: "LGA ID is required", cities: [] },
        { status: 400 }
      );
    }

    // Resolve LGA name to LGA ID if needed
    let lgaId = lgaIdentifier;
    // Check if the identifier looks like a name (non-numeric) rather than an ID
    if (isNaN(Number(lgaIdentifier))) {
      // Fetch LGAs for this state to find the matching LGA by name
      const lgas = await getLGAs(stateId);
      const matchingLga = lgas.find(l => l.name === lgaIdentifier);
      if (matchingLga) {
        lgaId = String(matchingLga.id);
      }
    }

    console.log(`[Places API] Fetching cities for stateId: ${stateId}, lgaId: ${lgaId} (from identifier: ${lgaIdentifier})`);
    const cities = await getCities(stateId, lgaId);
    console.log(`[Places API] Cities fetched for stateId ${stateId}, lgaId ${lgaId}: ${cities.length} items`);
    return NextResponse.json({ cities });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch cities";
    console.error(`[Places API] Failed to fetch cities:`, message);

    let status = 500;
    if (message.includes("API key")) status = 401;
    else if (message.includes("rate limit")) status = 429;
    else if (message.includes("unavailable")) status = 503;

    return NextResponse.json(
      { error: message, cities: [] },
      { status }
    );
  }
}