import { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sitemap - Floora-X",
  description: "Browse all pages on Floora-X property marketplace.",
  alternates: { canonical: `${SITE_URL}/sitemap` },
  openGraph: { url: `${SITE_URL}/sitemap` },
  robots: { index: true, follow: true },
};

export default function SitemapPage() {
  const sections = [
    {
      title: "Property Marketplace",
      items: [
        { label: "All Properties for Sale", href: "/buy" },
        { label: "Flats & Apartments for Sale", href: "/buy?category=flats-apartments" },
        { label: "Houses for Sale", href: "/buy?category=houses" },
        { label: "Land for Sale", href: "/buy?category=land" },
        { label: "Commercial Property for Sale", href: "/buy?category=commercial" },
        { label: "All Properties for Rent", href: "/rent" },
        { label: "Flats & Apartments for Rent", href: "/rent?category=flats-apartments" },
        { label: "Houses for Rent", href: "/rent?category=houses" },
        { label: "Office Space for Rent", href: "/rent?category=office-space" },
        { label: "Land Lease", href: "/rent?category=land" },
        { label: "Commercial Property for Rent", href: "/rent?category=commercial" },
        { label: "All Shortlets", href: "/shortlet" },
        { label: "Shortlets in Ibadan and Environs", href: "/shortlet?location=ibadan" },
        { label: "Shortlets in Lagos", href: "/shortlet?location=lagos" },
        { label: "Shortlets in Abuja", href: "/shortlet?location=abuja" },
      ],
    },
    {
      title: "Professionals",
      items: [
        { label: "All Real Estate Agents", href: "/agents" },
        { label: "Real Estate Agents in Lagos", href: "/agents?location=lagos" },
        { label: "Real Estate Agents in Abuja", href: "/agents?location=abuja" },
        { label: "Real Estate Agents in Rivers", href: "/agents?location=rivers" },
        { label: "Agent Pricing", href: "/pricing#agents" },
        { label: "All Real Estate Agencies", href: "/agencies" },
        { label: "Real Estate Agencies by Location", href: "/agencies?sort=location" },
        { label: "Agency Pricing", href: "/pricing#agencies" },
      ],
    },
    {
      title: "Blog & Resources",
      items: [
        { label: "Blog Home", href: "/blog" },
        { label: "Property News", href: "/blog?category=property-news" },
        { label: "Buying Guides", href: "/blog?category=buying-guides" },
        { label: "Renting Guides", href: "/blog?category=renting-guides" },
        { label: "Real Estate Investment", href: "/blog?category=investment" },
        { label: "Property Management", href: "/blog?category=property-management" },
        { label: "Real Estate Guides", href: "/blog?category=real-estate-guides" },
      ],
    },
    {
      title: "Information",
      items: [
        { label: "About Floora-X", href: "/about" },
        { label: "Contact Us", href: "/contact" },
        { label: "Pricing", href: "/pricing" },
        { label: "Help Centre", href: "/help" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
    },
    {
      title: "Account",
      items: [
        { label: "Log In", href: "/login" },
        { label: "Register", href: "/register" },
        { label: "Dashboard", href: "/dashboard" },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-12">
      <header className="space-y-3 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Site Map</h1>
        <p className="text-lg text-ink/70 max-w-2xl mx-auto">
          Browse all public pages on Floora-X. Use the navigation above for quick access to property listings,
          professional directories, and helpful guides.
        </p>
      </header>

      <main className="space-y-10">
        {sections.map((section) => (
          <section key={section.title} className="space-y-4">
            <h2 className="text-xl font-bold text-navy border-b border-navy/10 pb-2">{section.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block rounded-xl border border-navy/10 bg-white p-4 transition hover:border-teal hover:shadow-lg"
                  >
                    <span className="font-medium text-navy">{item.label}</span>
                    <span className="mt-1 block text-sm text-ink/60">{item.href}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="rounded-2xl border border-navy/10 bg-white p-6 text-center">
          <p className="text-ink/75">
            Looking for your account?{" "}
            <Link href="/dashboard" className="font-semibold text-teal hover:underline">
              Go to Dashboard
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}