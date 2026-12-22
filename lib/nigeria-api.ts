
import { NIGERIAN_STATES } from "./nigeria";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_URL = "https://nigeria-states-and-lga.p.rapidapi.com"; // Placeholder URL

// Simple in-memory cache
const cache = new Map<string, any>();

async function fetchFromApi(endpoint: string) {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const response = await fetch(`${RAPIDAPI_URL}${endpoint}`, {
    headers: {
      "x-rapidapi-key": RAPIDAPI_KEY,
      "x-rapidapi-host": "nigeria-states-and-lga.p.rapidapi.com",
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  return response.json();
}

export async function getStates() {
  return NIGERIAN_STATES;
}

export async function getLGAs(state: string) {
  const cacheKey = `lgas-${state}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  try {
    // Replace with correct endpoint after inspecting docs
    const lgas = await fetchFromApi(`/api/lgas?state=${state}`);
    cache.set(cacheKey, lgas);
    return lgas;
  } catch (error) {
    console.error("API error, falling back:", error);
    return ["LGA 1", "LGA 2", "LGA 3"]; // Fallback
  }
}

export async function getCities(state: string, lga: string) {
  // Similar logic for cities/neighbourhoods
  return ["City/Neighbourhood 1", "City/Neighbourhood 2"];
}
