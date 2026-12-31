"use client";

import { useActionState, useState, useEffect } from "react";
import { register } from "./actions";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { usePlaces } from "@/lib/places-hooks";
import type { FormState } from "@/lib/auth/types";

const roles = [
  { value: "CLIENT", title: "Property seeker", text: "Buy or rent a property" },
  { value: "LANDLORD", title: "Landlord / owner", text: "List your property for free" },
  { value: "AGENT", title: "Independent agent", text: "Grow your agent business" },
  { value: "AGENCY", title: "Real estate agency", text: "Manage a team and listings" },
];

const input =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

function EyeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function EyeOffIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

function Field({
  label,
  name,
  errors,
  children,
}: {
  label: string;
  name: string;
  errors?: Record<string, string[] | undefined>;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
      </label>
      {children}
      {errors?.[name]?.[0] && <p className="mt-1 text-sm text-red-600">{errors[name]![0]}</p>}
    </div>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, { error: undefined, fieldErrors: undefined });
  const [role, setRole] = useState("CLIENT");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const errs = state.fieldErrors;

  // Location hook for states
  const { states, loadingStates, statesError, refetchStates } = usePlaces({ autoFetchStates: true });

  // Capture referral code from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setReferralCode(ref.toUpperCase());
    }
  }, []);

  return (
    <form action={action} className="space-y-6">
      {/* Hidden referral code field */}
      <input type="hidden" name="referralCode" value={referralCode} />

      {referralCode && (
        <div className="rounded-xl bg-teal/5 border border-teal/20 p-4 text-center">
          <p className="text-sm font-medium text-teal/90">
            Referral code applied: <code className="font-mono text-lg">{referralCode}</code>
          </p>
        </div>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">I am a...</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {roles.map((r) => (
            <label key={r.value} className="cursor-pointer">
              <input
                type="radio"
                name="accountType"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="peer sr-only"
              />
              <div className="rounded-xl border-2 border-navy/10 bg-white p-4 transition peer-checked:border-teal peer-checked:bg-teal/5 peer-focus-visible:ring-2 peer-focus-visible:ring-teal">
                <div className="font-bold text-navy">{r.title}</div>
                <div className="text-sm text-ink/70">{r.text}</div>
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {role === "AGENCY" && (
        <Field label="Agency name" name="agencyName" errors={errs}>
          <input id="agencyName" name="agencyName" className={input} placeholder="e.g. Delta Homes Ltd" />
        </Field>
      )}

      <Field label="Full name" name="fullName" errors={errs}>
        <input id="fullName" name="fullName" autoComplete="name" className={input} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" name="email" errors={errs}>
          <input id="email" name="email" type="email" autoComplete="email" className={input} />
        </Field>
        <Field label="Phone number" name="phone" errors={errs}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="08012345678" className={input} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="State" name="state" errors={errs}>
          <select
            id="state"
            name="state"
            defaultValue=""
            className={input}
            disabled={loadingStates}
          >
            <option value="" disabled>Select state</option>
            {states.length > 0 ? (
              states.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)
            ) : (
              NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)
            )}
          </select>
          {statesError && <p className="mt-1 text-xs text-red-600">{statesError}</p>}
          {loadingStates && <p className="mt-1 text-xs text-ink/50">Loading states...</p>}
        </Field>
        <Field label="City" name="city" errors={errs}>
          <input id="city" name="city" autoComplete="address-level2" className={input} />
        </Field>
      </div>
      <div className="relative">
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy">Password</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            className={[input, errs?.['password'] && "border-red-500 !focus:border-red-500"].filter(Boolean).join(" ")}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy/50 hover:text-navy transition-colors"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
        {errs?.['password']?.[0] && (
          <p className="mt-1 text-sm text-red-600">{errs['password'][0]}</p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-amber px-6 py-3.5 font-bold text-navy transition hover:scale-[1.01] disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}