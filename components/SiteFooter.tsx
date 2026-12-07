import Link from "next/link";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/buy", label: "Buy" },
      { href: "/rent", label: "Rent" },
      { href: "/shortlet", label: "Shortlet" },
      { href: "/commercial", label: "Commercial" },
      { href: "/land", label: "Land" },
    ],
  },
  {
    title: "Professionals",
    links: [
      { href: "/agents", label: "Find an agent" },
      { href: "/agencies", label: "Find an agency" },
      { href: "/pricing", label: "Pricing" },
      { href: "/register", label: "List your property" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/help", label: "Help centre" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

const socials = [
  {
    label: "Instagram",
    href: "https://instagram.com/floorax",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="17.5" x2="17.51" y2="17.5" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@floorax",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19.5 10.2c-.7 1.2-2.1 3.5-4.1 4v-5.8c2-.7 3.2-1.7 4.1 1.8zM5.8 13.8c.7-1.2 2.1-3.5 4.1-4v5.8c-2 .7-3.2 1.7-4.1-1.8zM12.2 18.8c-1.2-.7-2.3-1.9-2.8-3.5h5.8c-.7 1.7-2.3 2.8-3 3.5zM7.1 5.2c1.2.7 2.3 1.9 2.8 3.5H5c.7-1.6 2.3-2.7 2.1-3.5z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/floorax",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 18.6A6 6 0 0 0 20 13c0-.8-.2-1.5-.5-2.2L21 11c-.4-.4-.7-.7-1-1l-1 1c-.7.7-1.4 1.4-2 2l-2-2c.5-.7.9-1.4 1-2.2A6 6 0 0 0 13 4c-1.1 0-2.1.4-2.9 1.1l-2 2c-.7-.7-1.4-1.4-2-2l2-2c.7-.7 1.1-1.5 1.1-2.2A6 6 0 0 0 3 13c0 1.1.4 2.1 1.1 2.9l-2 2c.7.7 1.4 1.4 2 2l-2 2c-.7.7-1.1 1.5-1.1 2.2A6 6 0 0 0 11 21c1.1 0 2.1-.4 2.9-1.1l2-2c.7.7 1.4 1.4 2 2l2-2c-.5.7-.9 1.4-1 2.2z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/2348000000000",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 12c0-4.4-3.6-8-8-8-1.4 0-2.7.3-3.9 1C6 4 5 4.8 5 6.2c0 1.3.9 2.6 2.3 3.4L3 16c-.3.5-.5 1-.5 1.7 0 .4.1.8.3 1.1.2.4.4.8.6 1.1 0 0 .1 0 .1.1.1.1.2.3.3.5l4 4c.2.2.4.3.7.3h.2c.2 0 .4-.1.5-.2l4-4c.4-.4.7-.7.9-1.1.1-.3.1-.7.1-1.1 0-.7-.1-1.3-.3-1.9l-4-4c-.3-.2-.4-.5-.4-.8 0-.2-.1-.4-.1-.6 0-.7.5-1.3 1.2-1.6C10 8.8 10.8 8 11.8 8c1.6 0 3 1.3 3.4 3 0 .3.1.6.1.9 0 4-3.6 8-8 8" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        {/* Left column: Brand + Contact + Socials */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Logo variant="dark" className="h-6 w-6" />
            <span className="text-sm font-semibold tracking-tight">Floora-X</span>
          </div>
          <p className="mt-0 max-w-xs text-sm text-white/70 leading-relaxed">
            Nigeria's property marketplace. Find homes, grow your real estate business, and transact with confidence.
          </p>

          {/* Customer support */}
          <div className="mt-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Customer support</p>
            <a
              href="tel:+2348000000000"
              className="inline-flex items-center gap-2.5 text-sm text-white transition-colors hover:text-teal-light"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 1 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 1 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              0800 000 0000
            </a>
            <a
              href="mailto:support@floora-x.com"
              className="inline-flex items-center gap-2.5 text-sm text-white transition-colors hover:text-teal-light"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
                <path d="m22 7 10 10L2 17 12 7z" />
              </svg>
              support@floora-x.com
            </a>
          </div>

          {/* Socials */}
          <div className="mt-8 flex items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-all hover:bg-teal-light/10 hover:border-teal-light hover:text-teal-light hover:-translate-y-1"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Link columns */}
        {columns.map((c) => (
          <div key={c.title}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-5">
              {c.title}
            </h3>
            <ul className="space-y-3">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-white/70 transition-colors hover:text-teal-light"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 py-8 mt-8 text-center text-xs text-white/40">
        &copy; {new Date().getFullYear()} Floora-X. All rights reserved.
      </div>
    </footer>
  );
}