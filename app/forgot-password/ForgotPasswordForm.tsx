"use client";

import { useState } from "react";
import Link from "next/link";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");

    // Basic client-side validation
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      const res = await fetch("/api/auth/reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        // Show server error message if provided, else fallback
        setMessage(data.error || "We couldn't process your request. Please try again.");
        return;
      }

      setStatus("sent");
      setMessage(data.message || "If your email exists, you'll receive a reset link.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  }

  if (status === "sent") {
    return (
      <div className="text-center py-4">
        <div className="w-16 h-16 bg-teal/10 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg className="w-8 h-8 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-navy">Check your email</h2>
        <p className="mt-2 text-ink/70 text-sm leading-relaxed">
          If an account exists for <strong className="text-navy">{email}</strong>, we&apos;ve sent a
          password reset link. It expires in 15 minutes.
        </p>
        <p className="mt-3 text-xs text-ink/50">
          Didn&apos;t get it? Check your spam folder or{" "}
          <button
            onClick={() => { setStatus("idle"); setEmail(""); }}
            className="font-semibold text-teal hover:underline"
          >
            try again
          </button>
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-amber px-6 py-3 font-bold text-navy transition hover:scale-[1.01]"
        >
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-navy">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30"
          placeholder="you@example.com"
        />
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-full bg-amber px-6 py-3.5 font-bold text-navy transition hover:scale-[1.01] disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Send reset link"}
      </button>
    </form>
  );
}
