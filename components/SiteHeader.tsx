"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";

const links = [
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/shortlet", label: "Shortlet" },
  { href: "/commercial", label: "Commercial" },
  { href: "/land", label: "Land" },
  { href: "/agents", label: "Agents" },
  { href: "/agencies", label: "Agencies" },
  { href: "/blog", label: "Blog" },
];

export default function SiteHeader() {
  const { data: session, status } = useSession();
  const user = session?.user;
  const initial = user?.name?.trim().charAt(0).toUpperCase() ??
                  user?.email?.trim().charAt(0).toUpperCase() ?? "";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when tapping outside it
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="Floora-X home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-navy/80 transition-colors hover:text-teal"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop: right side */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full border border-navy/15 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-navy transition-colors hover:border-teal"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                  {initial}
                </span>
                Dashboard
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm font-semibold text-navy/70 hover:text-teal"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-navy hover:text-teal">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-amber px-5 py-2 text-sm font-bold text-navy transition-transform hover:scale-[1.03]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-navy/15 text-navy md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="true"
          aria-label="Menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Mobile dropdown */}
        {open && (
          <div ref={menuRef} className="absolute right-0 mt-2 w-56 rounded-2xl border border-navy/10 bg-white p-3 shadow-xl md:hidden">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-navy hover:bg-mist"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 grid gap-2 border-t border-navy/10 pt-3">
              {user ? (
                <>
                  <Link href="/dashboard" className="rounded-lg bg-navy px-3 py-2 text-center text-sm font-semibold text-white">
                    Dashboard
                  </Link>
                  <button
                    onClick={() => { signOut({ callbackUrl: "/" }); setOpen(false); }}
                    className="w-full rounded-lg px-3 py-2 text-center text-sm font-semibold text-navy hover:bg-mist"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-lg px-3 py-2 text-center text-sm font-semibold text-navy hover:bg-mist">
                    Log in
                  </Link>
                  <Link href="/register" className="rounded-full bg-amber px-3 py-2 text-center text-sm font-bold text-navy">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
