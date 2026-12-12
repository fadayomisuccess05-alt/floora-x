import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password" };

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ResetPasswordPage({ params }: Props) {
  const { token } = await params;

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
