import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Floora-X",
  description: "Get in touch with the Floora-X team. We're here to help with your property marketplace questions.",
  alternates: { canonical: `${SITE_URL}/contact` },
  openGraph: { url: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Contact Us</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Have questions, feedback, or need assistance? We'd love to hear from you.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Get in Touch</h2>
        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-navy">Email</h3>
              <p className="text-ink/75">Support@floora-x.com</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-navy">Phone</h3>
              <p className="text-ink/75">08086530275</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-navy">Address</h3>
              <p className="text-ink/75">Akobo Ojurin, Ibadan, Oyo State, Nigeria</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Business Hours</h2>
        <dl className="mt-4 space-y-3 text-ink/80">
          <div className="flex justify-between">
            <dt className="font-medium">Monday - Friday</dt>
            <dd>8:00 AM - 6:00 PM (WAT)</dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium">Saturday</dt>
            <dd>9:00 AM - 4:00 PM (WAT)</dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium">Sunday</dt>
            <dd>Closed</dd>
          </div>
        </dl>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Quick Links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Link href="/help" className="rounded-xl border border-navy/10 bg-white p-4 hover:border-teal transition">
            <h3 className="font-semibold text-navy">Help Centre</h3>
            <p className="mt-1 text-sm text-ink/70">Find answers to common questions</p>
          </Link>
          <Link href="/terms" className="rounded-xl border border-navy/10 bg-white p-4 hover:border-teal transition">
            <h3 className="font-semibold text-navy">Terms & Conditions</h3>
            <p className="mt-1 text-sm text-ink/70">Read our terms of service</p>
          </Link>
          <Link href="/privacy" className="rounded-xl border border-navy/10 bg-white p-4 hover:border-teal transition">
            <h3 className="font-semibold text-navy">Privacy Policy</h3>
            <p className="mt-1 text-sm text-ink/70">Learn how we protect your data</p>
          </Link>
          <Link href="/about" className="rounded-xl border border-navy/10 bg-white p-4 hover:border-teal transition">
            <h3 className="font-semibold text-navy">About Floora-X</h3>
            <p className="mt-1 text-sm text-ink/70">Learn more about our mission</p>
          </Link>
        </div>
      </section>

      <section className="text-center">
        <Link href="/buy" className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-navy font-bold hover:bg-amber/90 transition">
          Back to Properties
        </Link>
      </section>
    </div>
  );
}