import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Floora-X",
  description: "Learn about Floora-X, Nigeria's trusted property marketplace connecting buyers, tenants, agents, and property owners.",
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: { url: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">About Floora-X</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Floora-X is a property marketplace built to make buying, renting, selling and discovering real estate in Nigeria
          easier, faster and more convenient.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Our Mission</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Our mission is to simplify the Nigerian real estate experience by making property discovery, advertising and
          professional connections more accessible, transparent and convenient.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Our Vision</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          To become a trusted destination for property discovery and real estate connections in Nigeria, empowering
          individuals and businesses to make better property decisions.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">What We Do</h2>
        <p className="mt-3 text-ink/80">At Floora-X, we provide a platform where users can:</p>
        <ul className="mt-4 space-y-3 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Discover residential properties available for sale</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Find houses and apartments for rent</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Explore commercial properties and business spaces</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Search for available land and investment opportunities</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Connect with real estate agents and agencies</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Advertise and list properties for potential buyers and tenants</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Explore professional services and available listing plans</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Why Choose Floora-X?</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <h3 className="font-semibold text-navy">Convenience</h3>
            <p className="text-ink/75">Explore different property categories in one place.</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-navy">Accessibility</h3>
            <p className="text-ink/75">Connect with property professionals and opportunities.</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-navy">Visibility</h3>
            <p className="text-ink/75">Give property owners, agents and agencies an opportunity to showcase their listings.</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-navy">Simplicity</h3>
            <p className="text-ink/75">Enjoy an easy-to-use property marketplace.</p>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Our Commitment</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We are committed to improving the way people discover and advertise properties in Nigeria. We encourage
          responsible property listings and informed decisions.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X serves as a marketplace connecting users. Users should independently verify property ownership,
          documentation, descriptions and transaction details before making payments or entering into agreements.
        </p>
      </section>

      <section className="text-center">
        <Link href="/buy" className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-navy font-bold hover:bg-amber/90 transition">
          Start Exploring Properties
        </Link>
      </section>
    </div>
  );
}