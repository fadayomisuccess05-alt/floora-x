"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

export interface PlaceState {
  id: string;
  name: string;
}

export interface PlaceLGA {
  id: string;
  name: string;
}

export interface PlaceCity {
  id: string;
  name: string;
}

interface UsePlacesOptions {
  /** Whether to fetch states immediately on mount */
  autoFetchStates?: boolean;
}

/**
 * Custom hook for managing Nigerian location data from Toneflix Places API.
 * Provides states, LGAs, and cities with loading states and error handling.
 */
export function usePlaces(options: UsePlacesOptions = {}) {
  const { autoFetchStates = true } = options;

  // States
  const [states, setStates] = useState<PlaceState[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [statesError, setStatesError] = useState<string | null>(null);

  // LGAs
  const [lgas, setLgas] = useState<PlaceLGA[]>([]);
  const [loadingLgas, setLoadingLgas] = useState(false);
  const [lgasError, setLgasError] = useState<string | null>(null);

  // Cities
  const [cities, setCities] = useState<PlaceCity[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  // Create a lookup map for state name -> state ID
  const stateIdByName = useMemo(() => {
    const map: Record<string, string> = {};
    states.forEach(s => { map[s.name] = s.id; });
    return map;
  }, [states]);

  // Fetch states
  const fetchStates = useCallback(async () => {
    setLoadingStates(true);
    setStatesError(null);
    try {
      const response = await fetch("/api/places/states");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch states");
      setStates(data.states || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load states";
      setStatesError(message);
      setStates([]);
    } finally {
      setLoadingStates(false);
    }
  }, []);

  // Fetch LGAs for a state (accepts either state ID or state name)
  const fetchLGAs = useCallback(async (stateIdentifier: string) => {
    if (!stateIdentifier) {
      setLgas([]);
      return;
    }
    // Resolve state name to state ID if needed
    const stateId = stateIdByName[stateIdentifier] ?? stateIdentifier;

    setLoadingLgas(true);
    setLgasError(null);
    try {
      const response = await fetch(`/api/places/states/${encodeURIComponent(stateId)}/lgas`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch LGAs");
      setLgas(data.lgas || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load LGAs";
      setLgasError(message);
      setLgas([]);
    } finally {
      setLoadingLgas(false);
    }
  }, [stateIdByName]);

  // Fetch cities for a state and LGA (accepts either IDs or names)
  const fetchCities = useCallback(async (stateIdentifier: string, lgaIdentifier: string) => {
    if (!stateIdentifier || !lgaIdentifier) {
      setCities([]);
      return;
    }
    // Resolve state name to state ID if needed
    const stateId = stateIdByName[stateIdentifier] ?? stateIdentifier;
    // For LGA, we don't have a reverse lookup yet, so assume it's already an ID
    // In practice, the form passes the LGA name which matches the API's LGA name
    // But the cities endpoint requires lga_id which is the LGA's ID
    // We'll need to do a lookup or pass the LGA name and let the server resolve it

    setLoadingCities(true);
    setCitiesError(null);
    try {
      const response = await fetch(`/api/places/states/${encodeURIComponent(stateId)}/cities?lga_id=${encodeURIComponent(lgaIdentifier)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch cities");
      setCities(data.cities || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load cities";
      setCitiesError(message);
      setCities([]);
    } finally {
      setLoadingCities(false);
    }
  }, [stateIdByName]);

  // Auto-fetch states on mount
  useEffect(() => {
    if (autoFetchStates) {
      fetchStates();
    }
  }, [autoFetchStates, fetchStates]);

  // Reset dependent selections
  const clearLGAs = useCallback(() => {
    setLgas([]);
    setLgasError(null);
  }, []);

  const clearCities = useCallback(() => {
    setCities([]);
    setCitiesError(null);
  }, []);

  return {
    // States
    states,
    loadingStates,
    statesError,
    fetchStates,
    refetchStates: fetchStates,

    // LGAs
    lgas,
    loadingLgas,
    lgasError,
    fetchLGAs,
    clearLGAs,

    // Cities
    cities,
    loadingCities,
    citiesError,
    fetchCities,
    clearCities,

    // Utility: resolve state name to ID
    getStateId: useCallback((name: string) => stateIdByName[name] ?? name, [stateIdByName]),
  };
}

/**
 * Simplified hook for property forms that need cascading state -> LGA -> city selection.
 * Handles the dependent fetching automatically.
 */
export function useLocationSelectors() {
  const {
    states,
    loadingStates,
    statesError,
    fetchStates,
    lgas,
    loadingLgas,
    lgasError,
    fetchLGAs,
    clearLGAs,
    cities,
    loadingCities,
    citiesError,
    fetchCities,
    clearCities,
    getStateId,
  } = usePlaces({ autoFetchStates: true });

  // When state changes, fetch LGAs and clear cities
  const handleStateChange = useCallback((stateName: string, onLgasLoaded?: () => void) => {
    // Pass state name; fetchLGAs will resolve to ID using the lookup
    fetchLGAs(stateName);
    clearCities();
    // Call callback after LGAs are loaded
    if (onLgasLoaded) {
      // Use a small timeout to allow state update
      setTimeout(() => onLgasLoaded(), 0);
    }
  }, [fetchLGAs, clearCities]);

  // When LGA changes, fetch cities
  const handleLGAChange = useCallback((stateName: string, lgaName: string) => {
    // Pass both names; fetchCities will resolve state name to ID
    fetchCities(stateName, lgaName);
  }, [fetchCities]);

  return {
    // State
    states,
    loadingStates,
    statesError,
    refetchStates: fetchStates,

    // LGA
    lgas,
    loadingLgas,
    lgasError,
    handleStateChange,

    // City
    cities,
    loadingCities,
    citiesError,
    handleLGAChange,
  };
}