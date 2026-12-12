"use client";

import { useActionState, useState } from "react";
import { resetPassword } from "@/lib/auth/actions";
import type { FormState } from "@/lib/auth/types";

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

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      const fd = new FormData();
      for (const [key, value] of formData.entries()) {
        fd.append(key, value);
      }
      fd.append("token", token);
      return resetPassword(prev, fd);
    },
    { error: undefined, fieldErrors: undefined }
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const errs = state.fieldErrors;

  return (
    <form action={action} className="space-y-5">
      <div className="relative">
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy">New password</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            className={[input, errs?.['password'] && "border-red-500 !focus:border-red-500"].filter(Boolean).join(" ")}
            placeholder="Enter new password"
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

      <div className="relative">
        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-navy">Confirm new password</label>
        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            className={[input, errs?.['confirmPassword'] && "border-red-500 !focus:border-red-500"].filter(Boolean).join(" ")}
            placeholder="Confirm new password"
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy/50 hover:text-navy transition-colors"
            aria-label={showConfirm ? "Hide password" : "Show password"}
          >
            {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
        {errs?.['confirmPassword']?.[0] && (
          <p className="mt-1 text-sm text-red-600">{errs['confirmPassword'][0]}</p>
        )}
      </div>

      {state.error && !errs?.['password'] && !errs?.['confirmPassword'] && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-amber px-6 py-3.5 font-bold text-navy transition hover:scale-[1.01] disabled:opacity-60"
      >
        {pending ? "Resetting..." : "Reset password"}
      </button>
    </form>
  );
}
