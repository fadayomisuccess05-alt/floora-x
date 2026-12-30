"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { NavDropdown, type NavDropdownGroup } from "./NavDropdown";
import { usePathname } from "next/navigation";
import {
  publicNavItems,
  getRoleNavItems,
  navGroups,
  dashboardRoutes,
} from "@/lib/nav-config";
import type { Role } from "@/lib/auth/types";

export type SiteHeaderProps = {
  /** Blog categories (from the DB) shown in the Blog dropdown. Empty → just link to /blog */
  blogCategories?: { name: string; slug: string }[];
};

export default function SiteHeader({ blogCategories = [] }: SiteHeaderProps) {
  const { data: session, status } = useSession();
  const user = session?.user;
  const role = (user?.accountType as Role) ?? null;
  const initial =
    user?.name?.trim().charAt(0).toUpperCase() ??
    user?.email?.trim().charAt(0).toUpperCase() ??
    "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  // Close mobile menu on route change (navigation) - only when pathname actually changes
  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      prevPathnameRef.current = pathname;
      if (mobileOpen) {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
    }
  }, [pathname, mobileOpen]);

  // Automatically close mobile menu when switching to desktop screen
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    // Check screen size immediately
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Determine navigation items based on auth state and role
  const navItems = user ? getRoleNavItems(role!) : publicNavItems;
  const dashboardHref = user && role ? dashboardRoutes[role] : "/dashboard";

  // Blog dropdown shows the real categories from the DB (fallback: just link to /blog)
  const liveNavGroups = {
    ...navGroups,
    blog: [
      {
        label: "Categories",
        items: [
          ...blogCategories.map((c) => ({
            type: "link" as const,
            label: c.name,
            href: `/blog?category=${c.slug}`,
          })),
          ...(blogCategories.length
            ? ([{ type: "divider" as const }] as NavDropdownGroup["items"])
            : []),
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

  // Close mobile menu when tapping outside it (using mousedown/up for better mobile compatibility)
  useEffect(() => {
    if (!mobileOpen) return;

    let isInsideMenu = false;

    function onMouseDown(e: MouseEvent) {
      if (mobileMenuRef.current && mobileMenuRef.current.contains(e.target as Node)) {
        isInsideMenu = true;
      }
    }

    function onMouseUp(e: MouseEvent) {
      const target = e.target as Node;
      const inMenu = mobileMenuRef.current?.contains(target) ?? false;
      const onHamburger = hamburgerRef.current?.contains(target) ?? false;
      const onOverlay = overlayRef.current?.contains(target) ?? false;

      // Close only if click ended outside menu, not on hamburger, and not on overlay
      if (!isInsideMenu && !inMenu && !onHamburger && !onOverlay) {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
      isInsideMenu = false;
    }

    function onTouchStart(e: TouchEvent) {
      if (mobileMenuRef.current && mobileMenuRef.current.contains(e.target as Node)) {
        isInsideMenu = true;
      }
    }

    function onTouchEnd(e: TouchEvent) {
      const target = e.target as Node;
      const inMenu = mobileMenuRef.current?.contains(target) ?? false;
      const onHamburger = hamburgerRef.current?.contains(target) ?? false;
      const onOverlay = overlayRef.current?.contains(target) ?? false;

      if (!isInsideMenu && !inMenu && !onHamburger && !onOverlay) {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
      isInsideMenu = false;
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
    }

    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("mouseup", onMouseUp, true);
    document.addEventListener("touchstart", onTouchStart);
    document.addEventListener("touchend", onTouchEnd);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("mouseup", onMouseUp, true);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setActiveDropdown(null);
  };

  const toggleMobileMenu = () => {
    setMobileOpen((o) => !o);
  };

  // Determine account actions based on auth state
  const showLogin = !user;
  const showRegister = !user;
  const showLogout = user ? (
    <button
      onClick={() => {
        signOut({ callbackUrl: "/" });
        closeMobileMenu();
      }}
      className="block w-full rounded-lg border border-navy/15 px-5 py-3 text-center text-sm font-semibold text-navy/80 hover:bg-mist transition-colors"
      role="menuitem"
    >
      Log out
    </button>
  ) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Floora-X Logo - left side, vertically centered - complete original logo with mark AND wordmark */}
        <Link href="/" aria-label="Floora-X home" className="flex-shrink-0">
          <Logo className="h-10 w-auto" />
        </Link>

        {/* Desktop navigation - hidden on mobile (md:hidden) */}
        <nav
          className="hidden md:flex items-center gap-0.5 flex-1 justify-center"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const groups = liveNavGroups[item.key as keyof typeof navGroups];
            if (item.hasDropdown && groups) {
              return (
                <NavDropdown
                  key={item.key}
                  trigger={item.label}
                  groups={groups}
                  align={
                    ["agents", "agencies", "blog"].includes(item.key)
                      ? "right"
                      : "left"
                  }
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

        {/* Desktop: Right side - Auth controls - hidden on mobile (md:hidden) */}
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
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-semibold text-navy/70 hover:text-teal transition-colors rounded-lg hover:bg-mist"
              >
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

        {/* Mobile right-side controls: Dashboard + Hamburger */}
        <div className="ml-auto flex items-center gap-2 md:hidden">
          {user && (
            <Link
              href={dashboardHref}
              className="flex items-center gap-2 rounded-full border border-navy/15 px-2 py-1.5 text-sm font-semibold text-navy transition-colors hover:border-teal hover:bg-mist"
              aria-label="Go to dashboard"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                {initial}
              </span>
              <span>Dashboard</span>
            </Link>
          )}

          <button
            ref={hamburgerRef}
            type="button"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-navy/15 text-navy transition-colors hover:bg-mist"
            onClick={toggleMobileMenu}
            aria-expanded={mobileOpen}
            aria-haspopup="true"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu overlay: sits behind the navigation panel */}
      {mobileOpen && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile navigation panel - positioned below hamburger, right-aligned */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed right-4 top-[3.75rem] z-50 max-h-[calc(100dvh-5rem)] w-[calc(100%-2rem)] max-w-[320px] overflow-y-auto overscroll-contain rounded-2xl border border-navy/10 bg-white p-4 shadow-xl md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <nav aria-label="Mobile navigation">
            <div className="space-y-2">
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
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-navy/80 transition-colors hover:bg-teal/10 hover:text-teal"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mt-4 space-y-2 border-t border-navy/10 pt-4">
            {!user && (
              <>
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="block rounded-lg border border-navy/15 px-4 py-3 text-center text-sm font-semibold text-navy/80 hover:bg-mist"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="block rounded-full bg-amber px-4 py-3 text-center text-sm font-bold text-navy hover:bg-amber/90"
                >
                  Register
                </Link>
              </>
            )}
            {user && (
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  signOut({ callbackUrl: "/" });
                }}
                className="block w-full rounded-lg border border-navy/15 px-4 py-3 text-center text-sm font-semibold text-navy/80 hover:bg-mist"
              >
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

