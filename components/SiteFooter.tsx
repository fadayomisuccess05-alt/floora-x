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
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@floorax",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.5 3h-2.7v11.5a2.8 2.8 0 1 1-2.1-2.7V9.1a5.5 5.5 0 1 0 4.8 5.4V8.6a6.7 6.7 0 0 0 3.6 1.1V7a4 4 0 0 1-3.6-4z" />
      </svg>
    },
  },
  {
    label: "X",
    href: "https://x.com/floorax",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.5 3h3.3l-7.2 8.3L22 21h-6.6l-5.2-6.6L4.3 21H1l7.7-8.8L1.4 3h6.8l4.7 6.1L17.5 3zm-1.2 16h1.8L7.7 4.9H5.8L16.3 19z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/2348000000000",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a9.9 9.9 0 0 0-8.5 15.1L2 22l5-1.4A9.9 9.9 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.4.8-.1.3-.7.8c-.1.1-.1.3 0 .5a9-ch9 0 0 0 3.3 3.2c.3.1.5.1.7-.1l1-.7c.1-.1.3-.2.5-.1l1.6.8c.2.1.4.2.4.4v.9c0 .3-.3.5-.5.6z" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo variant="dark" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Nigeria&rsquo;s property marketplace. Find homes, grow your real
            estate business, and transact with confidence.
          </p>

          <div className="mt-5 space-y-2 text-sm">
            <p className="font-semibold text-white">Customer support</p>
            <a
              href="tel:+2348000000000"
              className="inline-flex items-center gap-2 transition-colors hover:text-teal-light"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 a5.5 19.8 0 0 1-6.1-6.1 A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7 c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 a6 6 0 0 0 6-6l1.3-1.3a2 2 0 0 1 2.1-.5 c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9z" />
              </svg>
              0800 000 0000
            </a>
            <a
              href="mailto:support@floora-x.com"
              className="inline-flex items-center gap-2 transition-colors hover:text-teal-light"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 6 10-6" />
              </svg>
              support@floora-x.com
            </a>
          </div>

          <div className="mt-5 flex items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-teal-light hover:text-teal-light"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-sm font-semibold text-white">
              {c.title}
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="transition-colors hover:text-teal-light"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
        &copy; {new Date().getFullYear()} Floora-X. All rights reserved.
      </div>
    </footer>
  );
}
