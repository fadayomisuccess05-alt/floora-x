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
    href: "https://instagram.com/floora_x",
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
    label: "TikTok",
    href: "YOUR_TIKTOK_URL",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.72 4.1 1.08 1.09 2.57 1.64 4.1 1.72v3.95c-1.44-.05-2.87-.4-4.1-1.1-.54-.3-1.05-.66-1.53-1.05-.01 3.45.01 6.9-.02 10.35-.09 1.64-.63 3.2-1.59 4.52-1.56 2.16-4.3 3.57-6.97 3.48-1.64-.03-3.27-.53-4.55-1.54-2.12-1.64-3.31-4.4-2.96-7.06.23-1.64 1.05-3.18 2.29-4.27 1.4-1.26 3.33-1.92 5.2-1.75.02 1.45-.04 2.9-.04 4.35-1.24-.4-2.72-.11-3.6.86-.65.7-.95 1.7-.79 2.65.14.95.75 1.83 1.6 2.28.84.48 1.91.53 2.8.15.95-.4 1.65-1.3 1.8-2.32.05-.35.05-.7.05-1.05.01-6.1 0-12.2.01-18.3z"
          fill="#25F4EE"
          transform="translate(-0.7 0.4)"
        />
        <path
          d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.72 4.1 1.08 1.09 2.57 1.64 4.1 1.72v3.95c-1.44-.05-2.87-.4-4.1-1.1-.54-.3-1.05-.66-1.53-1.05-.01 3.45.01 6.9-.02 10.35-.09 1.64-.63 3.2-1.59 4.52-1.56 2.16-4.3 3.57-6.97 3.48-1.64-.03-3.27-.53-4.55-1.54-2.12-1.64-3.31-4.4-2.96-7.06.23-1.64 1.05-3.18 2.29-4.27 1.4-1.26 3.33-1.92 5.2-1.75.02 1.45-.04 2.9-.04 4.35-1.24-.4-2.72-.11-3.6.86-.65.7-.95 1.7-.79 2.65.14.95.75 1.83 1.6 2.28.84.48 1.91.53 2.8.15.95-.4 1.65-1.3 1.8-2.32.05-.35.05-.7.05-1.05.01-6.1 0-12.2.01-18.3z"
          fill="#FE2C55"
          transform="translate(0.7 0.4)"
        />
        <path
          d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.72 4.1 1.08 1.09 2.57 1.64 4.1 1.72v3.95c-1.44-.05-2.87-.4-4.1-1.1-.54-.3-1.05-.66-1.53-1.05-.01 3.45.01 6.9-.02 10.35-.09 1.64-.63 3.2-1.59 4.52-1.56 2.16-4.3 3.57-6.97 3.48-1.64-.03-3.27-.53-4.55-1.54-2.12-1.64-3.31-4.4-2.96-7.06.23-1.64 1.05-3.18 2.29-4.27 1.4-1.26 3.33-1.92 5.2-1.75.02 1.45-.04 2.9-.04 4.35-1.24-.4-2.72-.11-3.6.86-.65.7-.95 1.7-.79 2.65.14.95.75 1.83 1.6 2.28.84.48 1.91.53 2.8.15.95-.4 1.65-1.3 1.8-2.32.05-.35.05-.7.05-1.05.01-6.1 0-12.2.01-18.3z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "X",
    href: "YOUR_X_URL",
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
    label: "WhatsApp",
    href: "https://wa.me/2348086530275",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.149-.174.198-.298.297-.496.1-.198.05-.372-.025-.521-.074-.149-.669-1.611-.917-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.793.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.077 4.487.71.306 1.264.489 1.696.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
          fill="currentColor"
        />
        <path
          d="M12.004 2C6.478 2 1.978 6.5 1.976 12.026c0 1.768.462 3.494 1.341 5.012L2 22l5.094-1.336a10.01 10.01 0 004.91 1.28h.004c5.525 0 10.025-4.5 10.027-10.026A9.96 9.96 0 0019.1 4.9 9.96 9.96 0 0012.004 2zm0 18.25h-.003a8.34 8.34 0 01-4.25-1.162l-.305-.181-3.02.792.806-2.945-.198-.312a8.3 8.3 0 01-1.274-4.416c.002-4.55 3.704-8.25 8.252-8.25a8.2 8.2 0 015.837 2.42 8.2 8.2 0 012.416 5.84c-.002 4.55-3.704 8.214-8.261 8.214z"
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
              href="mailto:levellinelimited@gmail.com"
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
              levellinelimited@gmail.com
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
