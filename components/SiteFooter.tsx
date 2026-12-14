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
      { href: "/blog", label: "Blog" },
    ],
  },
];

const socials = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/floorahomes2026",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="17.5" x2="17.51" y2="17.5" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/floora_support",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.24H4.298z" />
      </svg>
    ),
  },
  {
    label: "Telegram",
    href: "https://t.me/FlooraXOfficial",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M22.17 2.102c-1.58-.958-9.75-5.82-11.41-6.73-1.65-.91-3.09-1.35-3.92-1.03-.82.33-1.32 1.55-1.48 2.72-.16 1.18-.13 3.06.1 4.36.23 1.3.54 2.3.59 2.48.05.18.08.4.02.6-.06.2-.2.51-.38.82-.18.31-.38.66-.55 1-.17.34-.38.73-.55 1.07-.17.34-.31.63-.41.85-.1.22-.12.36-.13.4-.01.04-.02.06-.02.08-.01.02-.02.03-.02.04-.01.12-.03.2-.04.27-.02.07-.02.13-.02.16-.01.07-.01.12-.01.16 0 .04 0 .08.01.11 0 .03.01.06.02.09.03.13.05.25.07.32.02.07.04.14.06.19.02.05.03.1.05.12.02.03.04.05.06.07.02.02.04.04.07.05.16.11 1.06 1.49 2.41 3.32 1.35 1.83 2.92 3.69 3.17 4.01.25.32.53.75.81 1.16.28.42.55.82.78 1.16.23.34.42.62.56.83.14.21.23.35.27.43.04.08.07.12.09.14.02.02.04.05.06.08.02.03.04.07.06.11.02.04.05.09.07.14.02.05.04.11.06.17.02.06.03.13.05.2.01.07.03.15.04.23.02.08.03.17.03.26.01.09.01.18 0 .24-.01.06-.03.1-.06.11-.03.02-.07.01-.12-.01-.05-.02-.12-.06-.2-.12-.08-.06-.17-.14-.26-.24-.09-.1-.2-.22-.32-.37-.12-.15-.26-.32-.41-.52-.15-.2-.31-.43-.5-.69-.19-.26-.4-.56-.63-.91-.23-.35-.49-.73-.76-1.14-.27-.41-.55-.85-.84-1.33-1.42-2.32-2.56-4.42-3.51-6.33-.95-1.91-1.72-3.64-2.32-5.19-.6-1.55-1.03-2.93-1.29-4.15-.26-1.22-.32-2.19-.18-2.91.14-.72.44-1.18.9-1.37.46-.19 1.1-.02 1.93.52.83.54 2.38 1.64 4.66 3.3 2.28 1.66 6.73 4.84 7.37 5.35.64.51 1.06.86 1.25 1.06.19.2.17.3-.06.3-.23 0-.54-.06-.91-.18-.37-.12-.84-.28-1.4-.48-.56-.2-1.21-.41-1.94-.65-.73-.24-1.55-.5-2.44-.78-.89-.28-1.84-.58-2.86-.9-1.02-.32-2.09-.66-3.22-1.03z"
          fill="currentColor"
        />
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
            <Logo variant="dark" className="h-6 w-6 mark-only" />
            <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
              Floora-X
            </span>
          </div>
          <p className="mt-0 max-w-xs text-sm text-white/70 leading-relaxed">
            Nigeria's property marketplace. Find homes, grow your real estate
            business, and transact with confidence.
          </p>

          {/* Customer support */}
          <div className="mt-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Customer support
            </p>
            <a
              href="tel:+2348086530275"
              className="inline-flex items-center gap-2.5 text-sm text-white transition-colors hover:text-teal-light"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 1 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 1 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              0808 653 0275
            </a>
            <a
              href="mailto:Support@floora-x.com"
              className="inline-flex items-center gap-2.5 text-sm text-white transition-colors hover:text-teal-light"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              Support@floora-x.com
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
