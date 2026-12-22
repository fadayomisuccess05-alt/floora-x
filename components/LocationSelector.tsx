"use client";

import { useState, useEffect } from "react";
import { getStates, getLGAs, getCities } from "@/lib/nigeria-api";

const input =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

export function LocationSelector({
  initialState,
  initialLga,
  initialCity,
  initialNeighbourhood,
  namePrefix = "",
}: {
  initialState?: string;
  initialLga?: string;
  initialCity?: string;
  initialNeighbourhood?: string;
  namePrefix?: string;
}) {
  const [states, setStates] = useState<readonly string[]>([]);
  const [lgas, setLgas] = useState<readonly string[]>([]);
  const [cities, setCities] = useState<readonly string[]>([]);

  const [selectedState, setSelectedState] = useState(initialState || "");
  const [selectedLga, setSelectedLga] = useState(initialLga || "");
  const [selectedCity, setSelectedCity] = useState(initialCity || "");
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState(initialNeighbourhood || "");

  const [loadingLgas, setLoadingLgas] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    getStates().then(setStates);
  }, []);

  useEffect(() => {
    if (selectedState) {
      setLoadingLgas(true);
      getLGAs(selectedState).then((data) => {
        setLgas(data);
        setLoadingLgas(false);
      });
      setSelectedLga("");
      setSelectedCity("");
      setSelectedNeighbourhood("");
    } else {
      setLgas([]);
    }
  }, [selectedState]);

  useEffect(() => {
    if (selectedState && selectedLga) {
      setLoadingCities(true);
      getCities(selectedState, selectedLga).then((data) => {
        setCities(data);
        setLoadingCities(false);
      });
      setSelectedCity("");
      setSelectedNeighbourhood("");
    } else {
      setCities([]);
    }
  }, [selectedState, selectedLga]);

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name={`${namePrefix}state`} value={selectedState} />
      <input type="hidden" name={`${namePrefix}lga`} value={selectedLga} />
      <input type="hidden" name={`${namePrefix}city`} value={selectedCity} />
      <input type="hidden" name={`${namePrefix}neighbourhood`} value={selectedNeighbourhood} />

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">State</label>
        <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className={input}>
          <option value="">Select state</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">LGA</label>
        <select value={selectedLga} onChange={(e) => setSelectedLga(e.target.value)} disabled={!selectedState || loadingLgas} className={input}>
          <option value="">{loadingLgas ? "Loading..." : "Select LGA"}</option>
          {lgas.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">City / Town</label>
        <input
            type="text"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            disabled={!selectedLga}
            className={input}
            placeholder="e.g. Ikeja"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-navy">Neighbourhood (Optional)</label>
        <input
            type="text"
            value={selectedNeighbourhood}
            onChange={(e) => setSelectedNeighbourhood(e.target.value)}
            className={input}
            placeholder="e.g. GRA"
        />
      </div>
    </div>
  );
}
