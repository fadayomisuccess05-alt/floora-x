import { NIGERIAN_STATES } from "./nigeria";
import { getStates as getToneflixStates, getLGAs as getToneflixLGAs, getCities as getToneflixCities } from "./toneflix-places";

/**
 * Location helpers using Toneflix Places API as the official Nigerian location data provider.
 *
 * Falls back to manual entry if the API is unavailable.
 * These functions return string arrays (names only) for backward compatibility with existing forms.
 */

// Helper to normalize ID to string
const normalizeId = (id: string | number | undefined): string => String(id ?? '');

/**
 * Get all Nigerian states.
 * Returns array of state names (for backward compatibility).
 * Use getToneflixStates() from toneflix-places.ts if you need state IDs.
 */
export async function getStates(): Promise<string[]> {
  try {
    const states = await getToneflixStates();
    if (states.length > 0) {
      return states.map(s => s.name);
    }
  } catch (error) {
    console.warn("Toneflix API unavailable, falling back to static states:", error);
  }
  // Fallback to static list
  return [...NIGERIAN_STATES];
}

/**
 * Get LGAs for a specific state.
 * @param state - The state name (not ID) for backward compatibility
 * Returns array of LGA names (for backward compatibility).
 * Use getToneflixLGAs(stateId) from toneflix-places.ts if you need LGA IDs.
 */
export async function getLGAs(state: string): Promise<string[]> {
  if (!state) return [];

  try {
    // First get states to find the ID for this state name
    const states = await getToneflixStates();
    const stateData = states.find(s => s.name === state);
    if (!stateData) {
      console.warn(`State "${state}" not found in Toneflix API`);
      return [];
    }

    const lgas = await getToneflixLGAs(normalizeId(stateData.id));
    if (lgas.length > 0) {
      return lgas.map(l => l.name);
    }
  } catch (error) {
    console.warn(`Failed to fetch LGAs for state "${state}":`, error);
  }
  // Return empty array on failure - form will allow manual entry
  return [];
}

/**
 * Get cities/towns for a specific state and LGA.
 * @param state - The state name (not ID) for backward compatibility
 * @param lga - The LGA name (not ID) for backward compatibility
 * Returns array of city/town names (for backward compatibility).
 * Use getToneflixCities(stateId, lgaId) from toneflix-places.ts if you need city IDs.
 */
export async function getCities(state: string, lga: string): Promise<string[]> {
  if (!state || !lga) return [];

  try {
    // Get state ID
    const states = await getToneflixStates();
    const stateData = states.find(s => s.name === state);
    if (!stateData) {
      console.warn(`State "${state}" not found in Toneflix API`);
      return [];
    }

    // Get LGA ID
    const lgas = await getToneflixLGAs(normalizeId(stateData.id));
    const lgaData = lgas.find(l => l.name === lga);
    if (!lgaData) {
      console.warn(`LGA "${lga}" not found in state "${state}"`);
      return [];
    }

    const cities = await getToneflixCities(normalizeId(stateData.id), normalizeId(lgaData.id));
    if (cities.length > 0) {
      return cities.map(c => c.name);
    }
  } catch (error) {
    console.warn(`Failed to fetch cities for state "${state}", LGA "${lga}":`, error);
  }
  // Return empty array on failure - form will allow manual entry
  return [];
}

/**
 * Get Toneflix state ID by name (for internal use when IDs are needed).
 */
export async function getStateId(stateName: string): Promise<string | null> {
  const states = await getToneflixStates();
  return states.find(s => s.name === stateName)?.id != null ? normalizeId(states.find(s => s.name === stateName)!.id) : null;
}

/**
 * Get Toneflix LGA ID by state name and LGA name (for internal use when IDs are needed).
 */
export async function getLGAId(stateName: string, lgaName: string): Promise<string | null> {
  const stateId = await getStateId(stateName);
  if (!stateId) return null;

  const lgas = await getToneflixLGAs(stateId);
  return lgas.find(l => l.name === lgaName)?.id != null ? normalizeId(lgas.find(l => l.name === lgaName)!.id) : null;
}

/**
 * Get Toneflix city ID by state name, LGA name, and city name (for internal use when IDs are needed).
 */
export async function getCityId(stateName: string, lgaName: string, cityName: string): Promise<string | null> {
  const stateId = await getStateId(stateName);
  if (!stateId) return null;

  const lgaId = await getLGAId(stateName, lgaName);
  if (!lgaId) return null;

  const cities = await getToneflixCities(stateId, lgaId);
  return cities.find(c => c.name === cityName)?.id != null ? normalizeId(cities.find(c => c.name === cityName)!.id) : null;
}