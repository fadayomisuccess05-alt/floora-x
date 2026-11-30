"use client";

import { useState } from "react";
import { saveAgentProfile, saveAgencyProfile } from "./actions";

const field =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

type AgentInit = { biography: string; yearsExperience: string; specialisations: string; cities: string };
type AgencyInit = { description: string; website: string; phone: string; address: string };

function Label({ text, hint, children }: { text: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-navy">{text}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink/60">{hint}</p>}
    </div>
  );
}

export function ProfileForm(props: { kind: "agent"; initial: AgentInit } | { kind: "agency"; initial: AgencyInit }) {
  const [a, setA] = useState<AgentInit>(props.kind === "agent" ? props.initial : { biography: "", yearsExperience: "", specialisations: "", cities: "" });
  const [g, setG] = useState<AgencyInit>(props.kind === "agency" ? props.initial : { description: "", website: "", phone: "", address: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");
    setBusy(true);
    const res =
      props.kind === "agent"
        ? await saveAgentProfile({
            biography: a.biography,
            yearsExperience: a.yearsExperience.trim() ? parseInt(a.yearsExperience, 10) : null,
            specialisations: a.specialisations,
            cities: a.cities,
          })
        : await saveAgencyProfile(g);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setMsg("Saved.");
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-2xl border border-navy/10 bg-white p-6">
      {props.kind === "agent" ? (
        <>
          <Label text="About you" hint="Shown on your public profile. Do not include phone numbers or emails.">
            <textarea className={field} rows={5} maxLength={1000} value={a.biography} onChange={(e) => setA({ ...a, biography: e.target.value })} />
          </Label>
          <Label text="Years of experience">
            <input className={field} inputMode="numeric" maxLength={2} value={a.yearsExperience} onChange={(e) => setA({ ...a, yearsExperience: e.target.value.replace(/\D/g, "") })} />
          </Label>
          <Label text="Specialisations" hint="Separate with commas, for example: Residential sales, Land, Short lets">
            <input className={field} maxLength={400} value={a.specialisations} onChange={(e) => setA({ ...a, specialisations: e.target.value })} />
          </Label>
          <Label text="Cities you work in" hint="Separate with commas, for example: Warri, Effurun, Asaba">
            <input className={field} maxLength={400} value={a.cities} onChange={(e) => setA({ ...a, cities: e.target.value })} />
          </Label>
        </>
      ) : (
        <>
          <Label text="About the agency" hint="Shown on your public profile. Do not include phone numbers or emails.">
            <textarea className={field} rows={5} maxLength={1500} value={g.description} onChange={(e) => setG({ ...g, description: e.target.value })} />
          </Label>
          <Label text="Website (optional)">
            <input className={field} maxLength={200} placeholder="https://" value={g.website} onChange={(e) => setG({ ...g, website: e.target.value })} />
          </Label>
          <Label text="Office phone (not shown publicly yet)">
            <input className={field} maxLength={30} value={g.phone} onChange={(e) => setG({ ...g, phone: e.target.value })} />
          </Label>
          <Label text="Office address (not shown publicly yet)">
            <input className={field} maxLength={250} value={g.address} onChange={(e) => setG({ ...g, address: e.target.value })} />
          </Label>
        </>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {msg && <p className="text-sm font-semibold text-teal">{msg}</p>}
      <button type="submit" disabled={busy} className="rounded-full bg-amber px-6 py-3 font-bold text-navy disabled:opacity-60">
        {busy ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}