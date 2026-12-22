import type { Role } from "@/lib/auth/types";

export const roleSlug: Record<Role, string> = {
  CLIENT: "client",
  LANDLORD: "landlord",
  AGENT: "agent",
  AGENCY: "agency",
  ADMIN: "admin",
};

export const roleLabel: Record<Role, string> = {
  CLIENT: "Property Seeker",
  LANDLORD: "Landlord",
  AGENT: "Agent",
  AGENCY: "Agency",
  ADMIN: "Administrator",
};

// Navigation sections for each role - organized into logical groups
export const dashboardSections: Record<Role, { label: string; items: string[] }[]> = {
  CLIENT: [
    {
      label: "Property Discovery",
      items: [
        "Browse Properties",
        "Saved Properties",
        "Following",
        "Property Alerts",
      ],
    },
    {
      label: "Transactions",
      items: [
        "Offers",
        "Inspections",
        "My Transactions",
        "Floora-Trust",
      ],
    },
    {
      label: "Communication",
      items: [
        "Messages",
        "Notifications",
      ],
    },
    {
      label: "Account",
      items: [
        "Settings",
      ],
    },
  ],
  LANDLORD: [
    {
      label: "My Properties",
      items: [
        "My Properties",
        "Add Property",
      ],
    },
    {
      label: "Transactions",
      items: [
        "Offers",
        "Inspection Requests",
        "Floora-Trust",
      ],
    },
    {
      label: "Communication",
      items: [
        "Messages",
        "Notifications",
      ],
    },
    {
      label: "Account",
      items: [
        "Settings",
      ],
    },
  ],
  AGENT: [
    {
      label: "Listings",
      items: [
        "My Listings",
        "Add Property",
        "Collaborative Listings",
        "Collaboration Requests",
      ],
    },
    {
      label: "Network",
      items: [
        "My Network",
        "Followers",
      ],
    },
    {
      label: "Transactions",
      items: [
        "Offers",
        "Inspections",
        "Transactions",
        "Floora-Trust",
      ],
    },
    {
      label: "Communication",
      items: [
        "Messages",
        "Notifications",
      ],
    },
    {
      label: "Business",
      items: [
        "Referral Program",
        "Analytics",
        "Commission Agreements",
        "Subscription",
      ],
    },
    {
      label: "Account",
      items: [
        "Settings",
      ],
    },
  ],
  AGENCY: [
    {
      label: "Company",
      items: [
        "Company Profile",
        "Manage Agents",
        "Assign Properties",
      ],
    },
    {
      label: "Properties",
      items: [
        "Properties",
        "Add Property",
        "Collaborative Listings",
      ],
    },
    {
      label: "Transactions",
      items: [
        "Offers",
        "Inspections",
        "Agreements",
        "Transactions",
        "Floora-Trust",
      ],
    },
    {
      label: "Communication",
      items: [
        "Messages",
        "Notifications",
      ],
    },
    {
      label: "Business",
      items: [
        "Referral Program",
        "Analytics",
        "Subscription",
      ],
    },
    {
      label: "Account",
      items: [
        "Settings",
      ],
    },
  ],
  ADMIN: [
    {
      label: "Users & Verification",
      items: [
        "User Management",
        "Verification",
      ],
    },
    {
      label: "Properties",
      items: [
        "Property Management",
        "Post Property",
        "Listing Approvals",
        "Duplicate Review",
      ],
    },
    {
      label: "Monetization",
      items: [
        "Monetization",
        "Payments",
        "Subscriptions",
        "Agent Promotions",
      ],
    },
    {
      label: "Floora-Trust",
      items: [
        "Floora-Trust",
        "Disputes",
      ],
    },
    {
      label: "Content",
      items: [
        "Blog Posts",
        "Blog Categories",
      ],
    },
    {
      label: "Communication",
      items: [
        "Messages",
        "Notifications",
      ],
    },
    {
      label: "Analytics & Reports",
      items: [
        "Reports",
        "Property Seeker Searches",
        "Agent Referral Management",
        "Audit Logs",
      ],
    },
    {
      label: "System",
      items: [
        "Locations",
        "System Settings",
      ],
    },
  ],
};

// Link mappings for each item by role.
// Items WITHOUT a link here are rendered with a "Soon" tag in the dashboard
// navigation — only map features whose routes actually exist.
export const itemLinks: Partial<Record<Role, Record<string, string>>> = {
  ADMIN: {
    "User Management": "/dashboard/admin/users",
    Verification: "/dashboard/admin/verification",
    "Property Management": "/dashboard/admin/listings",
    "Post Property": "/dashboard/admin/listings/post",
    "Listing Approvals": "/dashboard/admin/listings",
    "Duplicate Review": "/dashboard/admin/duplicates",
    Monetization: "/dashboard/admin/monetization",
    "Agent Promotions": "/dashboard/admin/promotions",
    "Property Seeker Searches": "/dashboard/admin/searches",
    "Agent Referral Management": "/dashboard/admin/referrals",
    Notifications: "/dashboard/notifications",
    "Floora-Trust": "/dashboard/admin/trust",
    Messages: "/dashboard/admin/messages",
    "Blog Posts": "/dashboard/admin/blog",
    "Blog Categories": "/dashboard/admin/blog/categories",
    Subscriptions: "/dashboard/admin/monetization",
  },
  CLIENT: {
    "Browse Properties": "/buy",
    "Saved Properties": "/dashboard/saved",
    Following: "/dashboard/following",
    "Property Alerts": "/dashboard/alerts",
    Inspections: "/dashboard/inspections",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    "Floora-Trust": "/dashboard/trust",
    Settings: "/dashboard/profile",
  },
  LANDLORD: {
    "My Properties": "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    "Inspection Requests": "/dashboard/inspections",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    "Floora-Trust": "/dashboard/trust",
    Settings: "/dashboard/profile",
  },
  AGENT: {
    "My Listings": "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    Inspections: "/dashboard/inspections",
    "Floora-Trust": "/dashboard/trust",
    "Referral Program": "/dashboard/referrals",
    Settings: "/dashboard/profile",
  },
  AGENCY: {
    "Company Profile": "/dashboard/profile",
    Properties: "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    Inspections: "/dashboard/inspections",
    "Floora-Trust": "/dashboard/trust",
    "Referral Program": "/dashboard/referrals",
    Settings: "/dashboard/profile",
  },
};

export type NavItem = { label: string; href?: string; badge?: number; section?: string };

export function getNav(role?: Role): NavItem[] {
  if (!role || !dashboardSections[role]) {
    return [{ label: "Home", href: "/" }];
  }

  const sections = dashboardSections[role];
  const navItems: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "Overview", href: `/dashboard/${roleSlug[role]}` },
    ...(role !== "ADMIN" ? [{ label: "Verification", href: "/dashboard/verification" }] : []),
  ];

  for (const section of sections) {
    if (section.items.length > 0) {
      navItems.push({ label: section.label, section: "header" });
    }
    for (const itemLabel of section.items) {
      const href = itemLinks[role]?.[itemLabel];
      if (href) {
        navItems.push({ label: itemLabel, href });
      } else {
        // Item without a route yet - show as placeholder
        navItems.push({ label: itemLabel });
      }
    }
  }

  return navItems;
}