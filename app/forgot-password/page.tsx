import Link from "next/link";
import type { Metadata } from "next";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold">Forgot your password?</h1>
      <p className="mt-2 text-ink/70">
        Enter the email you registered with and we&apos;ll send you a link to reset it.
      </p>
      <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <ForgotPasswordForm />
      </div>
      <p className="mt-5 text-center text-sm text-ink/70">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-teal hover:underline">Back to login</Link>
      </p>
    </div>
  );
}
