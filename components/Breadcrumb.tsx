"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumb({ items, className }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-sm ${className ?? ""}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="flex items-center gap-1.5 text-ink/60 hover:text-teal transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M2.5 11V5.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 2.5 11ZM3 5.5v5.5a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5V5.5a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5Z" />
            </svg>
            <span className="sr-only">Home</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label || index} className="flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-navy/30 flex-shrink-0">
                <path d="M5 4l6 4-6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item.href && !isLast ? (
                <Link href={item.href} className="text-ink/60 hover:text-teal transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className="text-navy font-medium" aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Helper function to generate breadcrumbs from pathname
export function useBreadcrumbs(): BreadcrumbItem[] {
  const pathname = usePathname();

  if (!pathname) return [];

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  let currentPath = "";
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    currentPath += `/${segment}`;

    // Skip dashboard and admin paths - they have their own nav
    if (segment === "dashboard" || segment === "admin") {
      continue;
    }

    // Format the label
    let label = segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    // Special cases
    if (segment === "buy") label = "Buy";
    else if (segment === "rent") label = "Rent";
    else if (segment === "shortlet") label = "Shortlet";
    else if (segment === "agents") label = "Agents";
    else if (segment === "agencies") label = "Agencies";
    else if (segment === "blog") label = "Blog";
    else if (segment === "property") label = "Property";
    else if (segment === "pricing") label = "Pricing";
    else if (segment === "about") label = "About";
    else if (segment === "contact") label = "Contact";
    else if (segment === "help") label = "Help";
    else if (segment === "privacy") label = "Privacy Policy";
    else if (segment === "terms") label = "Terms & Conditions";
    else if (segment === "saved") label = "Saved Properties";
    else if (segment === "following") label = "Following";
    else if (segment === "alerts") label = "Property Alerts";
    else if (segment === "offers") label = "Offers";
    else if (segment === "inspections") label = "Inspections";
    else if (segment === "messages") label = "Messages";
    else if (segment === "notifications") label = "Notifications";
    else if (segment === "trust") label = "Floora-Trust";
    else if (segment === "profile") label = "Profile";
    else if (segment === "properties") label = "Properties";
    else if (segment === "new") label = "Add Property";
    else if (segment === "referrals") label = "Referral Program";
    else if (segment === "analytics") label = "Analytics";
    else if (segment === "verification") label = "Verification";
    else if (segment.startsWith("blog?") || segment.includes("category")) {
      // Category pages handled separately
      continue;
    }

    breadcrumbs.push({ label, href: i < segments.length - 1 ? currentPath : undefined });
  }

  return breadcrumbs;
}

// Property-specific breadcrumb
export function PropertyBreadcrumb({
  propertyId,
  propertyTitle,
  categoryName,
  transactionType,
}: {
  propertyId: string;
  propertyTitle: string;
  categoryName?: string;
  transactionType?: string;
}) {
  const items: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    {
      label: transactionType === "FOR_SALE" ? "Buy" : transactionType === "SHORT_TERM" ? "Shortlet" : "Rent",
      href: transactionType === "FOR_SALE" ? "/buy" : transactionType === "SHORT_TERM" ? "/shortlet" : "/rent",
    },
  ];

  if (categoryName) {
    items.push({ label: categoryName, href: undefined });
  }

  items.push({ label: propertyTitle.length > 40 ? propertyTitle.slice(0, 40) + "..." : propertyTitle, href: undefined });

  return <Breadcrumb items={items} />;
}

// Blog breadcrumb
export function BlogBreadcrumb({
  postTitle,
  categoryName,
  categorySlug,
}: {
  postTitle?: string;
  categoryName?: string;
  categorySlug?: string;
}) {
  const items: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
  ];

  if (categoryName && categorySlug) {
    items.push({ label: categoryName, href: `/blog?category=${categorySlug}` });
  }

  if (postTitle) {
    items.push({ label: postTitle.length > 40 ? postTitle.slice(0, 40) + "..." : postTitle, href: undefined });
  }

  return <Breadcrumb items={items} />;
}

// Professional (agent/agency) breadcrumb
export function ProfessionalBreadcrumb({
  type,
  name,
  location,
}: {
  type: "agent" | "agency";
  name: string;
  location?: string;
}) {
  const items: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: type === "agent" ? "Agents" : "Agencies", href: type === "agent" ? "/agents" : "/agencies" },
  ];

  if (location) {
    items.push({ label: location, href: undefined });
  }

  items.push({ label: name.length > 40 ? name.slice(0, 40) + "..." : name, href: undefined });

  return <Breadcrumb items={items} />;
}