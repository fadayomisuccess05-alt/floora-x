"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { NavDropdown, type NavDropdownGroup } from "./NavDropdown";
import { publicNavItems, getRoleNavItems, navGroups, dashboardRoutes } from "@/lib/nav-config";
import type { Role } from "@/lib/auth/types";

export type SiteHeaderProps = {
  /** Blog categories (from the DB) shown in the Blog dropdown. Empty → just link to /blog */
  blogCategories?: { name: string; slug: string }[];
};

export default function SiteHeader({ blogCategories = [] }: SiteHeaderProps) {
  const { data: session, status } = useSession();
  const user = session?.user;
  const role = (user?.accountType as Role) ?? null;
  const initial = user?.name?.trim().charAt(0).toUpperCase() ??
                  user?.email?.trim().charAt(0).toUpperCase() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Determine navigation items based on auth state and role
  const navItems = user ? getRoleNavItems(role!) : publicNavItems;
  const dashboardHref = user && role ? dashboardRoutes[role] : "/dashboard";

  // Blog dropdown shows the real categories from the DB (fallback: just the blog link)
  const liveNavGroups = {
    ...navGroups,
    blog: [
      {
        label: "Categories",
        items: [
          ...blogCategories.map(
            (c) => ({ type: "link" as const, label: c.name, href: `/blog?category=${c.slug}` })
          ),
          ...(blogCategories.length ? ([{ type: "divider" as const }] as NavDropdownGroup["items"]) : []),
          { type: "link" as const, label: "All Blog Posts", href: "/blog" },
        ],
      },
    ] as NavDropdownGroup[],
  };

  const handleOpenDropdown = (key: string) => {
    setActiveDropdown(key);
  };

  const handleCloseDropdown = () => {
    setActiveDropdown(null);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close mobile menu when tapping outside it
  useEffect(() => {
    if (!mobileOpen) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node) &&
          overlayRef.current && !overlayRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileOpen((o) => !o);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link href="/" aria-label="Floora-X home" className="flex-shrink-0">
          <Logo />
        </Link>

        {/* Desktop: Main navigation with dropdowns */}
        <nav className="hidden items-center gap-0.5 md:flex flex-1 justify-center" aria-label="Main navigation">
          {navItems.map((item) => {
            const groups = liveNavGroups[item.key as keyof typeof navGroups];
            if (item.hasDropdown && groups) {
              return (
                <NavDropdown
                  key={item.key}
                  trigger={item.label}
                  groups={groups}
                  align={["agents", "agencies", "blog"].includes(item.key) ? "right" : "left"}
                  dropdownKey={item.key}
                  activeKey={activeDropdown}
                  onOpen={handleOpenDropdown}
                  onClose={handleCloseDropdown}
                />
              );
            }
            return (
              <Link
                key={item.key}
                href={item.href}
                className="px-4 py-2.5 text-sm font-medium text-navy/80 transition-all duration-200 hover:text-teal hover:bg-mist rounded-xl"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop: Right side - Auth controls */}
        <div className="hidden items-center gap-3 md:flex flex-shrink-0 ml-6">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 rounded-full border border-navy/15 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-navy transition-all duration-200 hover:border-teal hover:bg-mist"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                  {initial}
                </span>
                Dashboard
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm font-semibold text-navy/70 hover:text-teal transition-colors px-2 py-1 rounded-lg hover:bg-mist"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-sm font-semibold text-navy/70 hover:text-teal transition-colors rounded-lg hover:bg-mist">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-amber px-5 py-2 text-sm font-bold text-navy transition-all duration-200 hover:scale-[1.02] hover:bg-amber/90 shadow-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-navy/15 text-navy md:hidden transition-colors hover:bg-mist"
          onClick={toggleMobileMenu}
          aria-expanded={mobileOpen}
          aria-haspopup="true"
          aria-label="Menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed inset-y-0 left-0 z-50 w-full max-w-sm md:hidden animate-slide-in"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="flex h-full flex-col bg-white shadow-xl">
            {/* Drawer header */}
            <div className="flex h-16 items-center justify-between border-b border-navy/10 px-4">
              <Link href="/" aria-label="Floora-X home" className="flex-shrink-0" onClick={closeMobileMenu}>
                <Logo />
              </Link>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-navy/15 text-navy transition-colors hover:bg-mist"
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Drawer content */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-6" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const groups = liveNavGroups[item.key as keyof typeof navGroups];
                if (item.hasDropdown && groups) {
                  return (
                    <NavDropdown
                      key={item.key}
                      trigger={item.label}
                      groups={groups}
                      mobile={true}
                      dropdownKey={item.key}
                      activeKey={activeDropdown}
                      onOpen={handleOpenDropdown}
                      onClose={handleCloseDropdown}
                    />
                  );
                }
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-navy/80 hover:bg-teal/10 hover:text-teal transition-colors"
                    role="menuitem"
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Divider */}
              <div className="border-t border-navy/10 my-4" />

              {/* Auth controls */}
              <div className="space-y-3">
                {user ? (
                  <>
                    <Link
                      href={dashboardHref}
                      onClick={closeMobileMenu}
                      className="block w-full rounded-lg bg-navy px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-navy/90"
                      role="menuitem"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={() => { signOut({ callbackUrl: "/" }); closeMobileMenu(); }}
                      className="w-full rounded-lg border border-navy/15 px-4 py-3 text-center text-sm font-semibold text-navy/80 hover:bg-mist transition-colors"
                      role="menuitem"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={closeMobileMenu}
                      className="block rounded-lg border border-navy/15 px-4 py-3 text-center text-sm font-semibold text-navy/70 hover:bg-mist transition-colors"
                      role="menuitem"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      onClick={closeMobileMenu}
                      className="block rounded-full bg-amber px-4 py-3 text-center text-sm font-bold text-navy transition-colors hover:bg-amber/90"
                      role="menuitem"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>

            {/* Drawer footer */}
            <div className="border-t border-navy/10 p-4 text-center text-xs text-navy/45">
              Floora-X &copy; {new Date().getFullYear()}
            </div>
          </div>
        </div>
      )}

      {/* Keyframe animations */}
      <style jsx>{`
        @keyframes dropdownSlide {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideOut {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(-100%);
          }
        }
        .animate-fade-in {
          animation: fadeIn 200ms ease-out;
        }
        .animate-slide-in {
          animation: slideIn 300ms ease-out;
        }
        .animate-slide-down {
          animation: slideDown 180ms ease-out;
        }
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thumb-navy\/20::-webkit-scrollbar-thumb {
          background-color: rgba(11, 37, 69, 0.2);
        }
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
      `}</style>
    </header>
  );
}