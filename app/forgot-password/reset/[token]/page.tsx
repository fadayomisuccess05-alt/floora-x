import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { validatePasswordResetToken } from "@/lib/auth/password-reset";

export const metadata: Metadata = { title: "Reset password" };

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ResetPasswordPage({ params }: Props) {
  const { token } = await params;

  // Validate token server-side before rendering the form.
  // BUT DO NOT consume it — the token must remain usable until the user
  // actually submits a new password. validatePasswordResetToken() only
  // checks validity; consumption happens atomically on submission.
  const result = await validatePasswordResetToken(token);

  if (!result || result.error) {
    // Token is invalid, expired, or already used
    // Show a friendly error page instead of the form
    return (
      <div className="mx-auto max-w-md px-4 py-14 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-navy">Invalid or expired reset link</h1>
        <p className="mt-2 text-ink/70">
          {result?.error || "This password reset link is invalid or has expired."}
        </p>
        <p className="mt-3 text-sm text-ink/60">
          Please request a new password reset link.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-block rounded-full bg-amber px-6 py-3 font-bold text-navy transition hover:scale-[1.01]"
        >
          Request new link
        </Link>
        <p className="mt-4 text-sm text-ink/70">
          <Link href="/login" className="font-semibold text-teal hover:underline">Back to login</Link>
        </p>
      </div>
    );
  }

  // Token is valid - show the reset form
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold">Reset your password</h1>
      <p className="mt-2 text-ink/70">Enter your new password below. It must be at least 8 characters.</p>
      <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <ResetPasswordForm token={token} />
      </div>
      <p className="mt-5 text-center text-sm text-ink/70">
        <Link href="/login" className="font-semibold text-teal hover:underline">Back to login</Link>
      </p>
    </div>
  );
}