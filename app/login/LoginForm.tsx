"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormState } from "@/lib/auth/types";

type SignInResult = { error?: string; ok?: boolean; url?: string } | undefined;

const input =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

function EyeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542 7z" />
    </svg>
  );
}

function EyeOffIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943-9.542 7z" />
    </svg>
  );
}

export function LoginForm({ initialError }: { initialError?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { update: updateSession } = useSession();
  const [error, setError] = useState<string | undefined>(
    initialError ? "Invalid email or password. Please check your details and try again." : undefined
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    setFieldErrors({});
    setPending(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      setError("Enter your email and password.");
      setFieldErrors({ email: ["Enter your email and password."] });
      setPending(false);
      return;
    }

    try {
      // Call signIn with redirect: false so NextAuth returns { error } / { ok }
      // instead of redirecting to its default error page on authentication failure.
      const result = (await signIn("credentials", {
        email,
        password,
        redirect: false,
      })) as { error?: string; ok?: boolean; url?: string } | undefined;

      if (result?.error) {
        // Authentication failed - show error on same page
        setError("Invalid email or password. Please check your details and try again.");
        setPending(false);
        return;
      }

      if (result?.ok) {
        // Authentication succeeded - set flag and redirect manually
        sessionStorage.setItem("floora-auth-refetch", "1");
        // Force immediate session update on client side
        await updateSession();
        // Refresh server components to update session data
        await router.refresh();
        router.push(callbackUrl);
      }
    } catch (err) {
      // With redirect: false, signIn should not throw redirects.
      // Any redirect here is unexpected — treat as a failure, not a success.
      setError("An unexpected error occurred. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-navy">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" className={input} />
      </div>
      <div className="relative">
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy">Password</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className={[input, fieldErrors?.['password'] && "border-red-500 !focus:border-red-500"].filter(Boolean).join(" ")}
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
        {fieldErrors?.['password']?.[0] && (
          <p className="mt-1 text-sm text-red-600">{fieldErrors['password'][0]}</p>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-amber px-6 py-3.5 font-bold text-navy transition hover:scale-[1.01] disabled:opacity-60"
      >
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}