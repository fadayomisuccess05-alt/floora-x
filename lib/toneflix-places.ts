/**
 * Toneflix Places API Client
 *
 * Server-side only - never expose TONEFLIX_PLACES_API_KEY to client.
 * Provides typed access to Nigerian states, LGAs, and cities/towns.
 *
 * API Documentation: https://github.com/toneflix/places
 * Base URL: https://places.toneflix.net/api/v1
 */

const BASE_URL = "https://places.toneflix.net/api/v1";

interface ToneflixState {
  id: string | number;
  name: string;
  capital?: string;
  code?: string;
  stateId?: number;
}

interface ToneflixLGA {
  id: string | number;
  name: string;
  state_id: string | number;
  stateId?: number;
}

interface ToneflixCity {
  id: string | number;
  name: string;
  state_id: string | number;
  lga_id: string | number;
  stateId?: number;
  lgaId?: number;
}

// Actual API response format from Toneflix
interface ToneflixApiResponse<T> {
  data: T;
  status: string;
  message?: string;
  statusCode?: number;
  error?: string;
}

/**
 * Get the API key from environment variables.
 * Throws if not configured - this is a server-only function.
 */
function getApiKey(): string {
  const key = process.env.TONEFLIX_PLACES_API_KEY;
  if (!key) {
    throw new Error("TONEFLIX_PLACES_API_KEY environment variable is not set");
  }
  return key;
}

/**
 * Make a request to the Toneflix Places API.
 * Handles authentication, rate limits, and error responses.
 */
async function fetchFromToneflix<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const apiKey = getApiKey();

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "X-Api-Key": apiKey,
      "Content-Type": "application/json",
      ...options.headers,
    },
    // 10 second timeout for API calls
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    let errorMessage = `Toneflix API error: ${response.status}`;

    if (errorText) {
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = errorText.slice(0, 200);
      }
    }

    // Provide specific messages for common errors
    if (response.status === 401) {
      errorMessage = "Invalid or missing Toneflix API key";
    } else if (response.status === 429) {
      errorMessage = "Toneflix API rate limit exceeded. Please try again later.";
    } else if (response.status >= 500) {
      errorMessage = "Toneflix API is currently unavailable. Please try again later.";
    }

    // Diagnostic logging (server-side only, no secrets)
    console.error(`[Toneflix API] ${endpoint} failed:`, {
      status: response.status,
      error: errorMessage,
      endpoint,
    });

    throw new Error(errorMessage);
  }

  const apiResponse = await response.json() as ToneflixApiResponse<T>;

  // Handle Toneflix's actual response format: { data: [...], status: "success", ... }
  if (apiResponse.status !== "success") {
    const errorMsg = apiResponse.message || "Toneflix API returned an error";
    console.error(`[Toneflix API] ${endpoint} returned error status:`, {
      status: apiResponse.status,
      message: apiResponse.message,
      statusCode: apiResponse.statusCode,
      endpoint,
    });
    throw new Error(errorMsg);
  }

  // Diagnostic logging for successful requests
  const resultData = apiResponse.data;
  const itemCount = Array.isArray(resultData) ? resultData.length : 'non-array';
  console.log(`[Toneflix API] ${endpoint} succeeded:`, {
    itemCount,
    endpoint,
  });

  return resultData;
}

/**
 * In-memory cache for API responses to reduce unnecessary requests.
 * Cache expires after 1 hour.
 */
const cache = new Map<string, { data: any; expires: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, expires: Date.now() + CACHE_TTL });
}

/**
 * Normalize state ID to string for consistent internal use
 */
function normalizeId(id: string | number | undefined): string {
  return String(id ?? '');
}

/**
 * Get all Nigerian states.
 * Returns array of states with their IDs (required for LGA/city requests).
 */
export async function getStates(): Promise<ToneflixState[]> {
  const cached = getCached<ToneflixState[]>("states");
  if (cached) return cached;

  try {
    const data = await fetchFromToneflix<ToneflixState[]>("/states");
    // Normalize IDs to strings
    const normalized = data.map(s => ({ ...s, id: normalizeId(s.id) }));
    setCache("states", normalized);
    return normalized;
  } catch (error) {
    // Return empty array on failure - callers should handle gracefully
    console.error("[Toneflix] Failed to fetch states:", error);
    return [];
  }
}

/**
 * Get LGAs for a specific state.
 * @param stateId - The state ID from Toneflix (not array index, not state name)
 */
export async function getLGAs(stateId: string): Promise<ToneflixLGA[]> {
  if (!stateId) return [];

  const cacheKey = `lgas:${stateId}`;
  const cached = getCached<ToneflixLGA[]>(cacheKey);
  if (cached) return cached;

  try {
    const data = await fetchFromToneflix<ToneflixLGA[]>(`/states/${stateId}/lgas`);
    // Normalize IDs to strings
    const normalized = data.map(l => ({ ...l, id: normalizeId(l.id), state_id: normalizeId(l.state_id) }));
    setCache(cacheKey, normalized);
    return normalized;
  } catch (error) {
    console.error(`[Toneflix] Failed to fetch LGAs for stateId ${stateId}:`, error);
    throw error; // Re-throw so caller can handle specific errors
  }
}

/**
 * Get cities/towns for a specific state and LGA.
 * @param stateId - The state ID from Toneflix
 * @param lgaId - The LGA ID from Toneflix
 */
export async function getCities(stateId: string, lgaId: string): Promise<ToneflixCity[]> {
  if (!stateId || !lgaId) return [];

  const cacheKey = `cities:${stateId}:${lgaId}`;
  const cached = getCached<ToneflixCity[]>(cacheKey);
  if (cached) return cached;

  try {
    const data = await fetchFromToneflix<ToneflixCity[]>(`/states/${stateId}/cities?lga_id=${lgaId}`);
    // Normalize IDs to strings
    const normalized = data.map(c => ({
      ...c,
      id: normalizeId(c.id),
      state_id: normalizeId(c.state_id),
      lga_id: normalizeId(c.lga_id)
    }));
    setCache(cacheKey, normalized);
    return normalized;
  } catch (error) {
    console.error(`[Toneflix] Failed to fetch cities for stateId ${stateId}, lgaId ${lgaId}:`, error);
    throw error; // Re-throw so caller can handle specific errors
  }
}

/**
 * Get state name by ID (useful for display).
 */
export async function getStateName(stateId: string): Promise<string | null> {
  const states = await getStates();
  const state = states.find(s => normalizeId(s.id) === stateId);
  return state?.name ?? null;
}

/**
 * Get LGA name by ID (useful for display).
 */
export async function getLGAName(stateId: string, lgaId: string): Promise<string | null> {
  const lgas = await getLGAs(stateId);
  const lga = lgas.find(l => normalizeId(l.id) === lgaId);
  return lga?.name ?? null;
}

/**
 * Get city name by ID (useful for display).
 */
export async function getCityName(stateId: string, lgaId: string, cityId: string): Promise<string | null> {
  const cities = await getCities(stateId, lgaId);
  const city = cities.find(c => normalizeId(c.id) === cityId);
  return city?.name ?? null;
}

/**
 * Clear the in-memory cache (useful for testing or forced refresh).
 */
export function clearCache(): void {
  cache.clear();
}

/**
 * Check if the Toneflix API is configured and reachable.
 * Useful for health checks and feature flags.
 */
export async function checkApiHealth(): Promise<{ healthy: boolean; error?: string }> {
  try {
    const states = await getStates();
    return { healthy: states.length > 0 };
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}