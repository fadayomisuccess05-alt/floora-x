import type { Role } from "@/lib/auth/session";

export const roleSlug: Record<Role, string> = {
  CLIENT: "client",
  LANDLORD: "landlord",
  AGENT: "agent",
  AGENCY: "agency",
  ADMIN: "admin",
};

export const roleLabel: Record<Role, string> = {
  CLIENT: "Property seeker",
  LANDLORD: "Landlord",
  AGENT: "Agent",
  AGENCY: "Agency",
  ADMIN: "Administrator",
};

const items: Record<Role, string[]> = {
  CLIENT: [
    "Browse Properties",
    "Saved Properties",
    "Following",
    "Property Alerts",
    "Offers",
    "Inspections",
    "Messages",
    "My Transactions",
    "Floora-Trust",
    "Notifications",
    "Reviews",
    "Settings",
  ],
  LANDLORD: [
    "My Properties",
    "Add Property",
    "Offers",
    "Inspection Requests",
    "Messages",
    "Agent Collaboration",
    "Agreements",
    "Transactions",
    "Floora-Trust",
    "Notifications",
    "Settings",
  ],
  AGENT: [
    "My Listings",
    "Add Property",
    "Collaborative Listings",
    "Collaboration Requests",
    "My Network",
    "Messages",
    "Commission Agreements",
    "Offers",
    "Inspections",
    "Transactions",
    "Floora-Trust",
    "Analytics",
    "Followers",
    "Subscription",
    "Notifications",
    "Settings",
  ],
  AGENCY: [
    "Company Profile",
    "Properties",
    "Add Property",
    "Collaborative Listings",
    "Manage Agents",
    "Assign Properties",
    "Messages",
    "Offers",
    "Inspections",
    "Agreements",
    "Transactions",
    "Floora-Trust",
    "Analytics",
    "Subscription",
    "Notifications",
    "Settings",
  ],
  ADMIN: [
    "User Management",
    "Verification",
    "Property Management",
    "Listing Approvals",
    "Collaboration",
    "Subscriptions",
    "Monetization",
    "Payments",
    "Floora-Trust",
    "Disputes",
    "Reviews",
    "Notifications",
    "Locations",
    "Reports",
    "Audit Logs",
    "System Settings",
  ],
};

export type NavItem = { label: string; href?: string; badge?: number };

const itemLinks: Partial<Record<Role, Record<string, string>>> = {
  ADMIN: {
    Verification: "/dashboard/admin/verification",
    "Listing Approvals": "/dashboard/admin/listings",
    Monetization: "/dashboard/admin/monetization",
    Notifications: "/dashboard/notifications",
    "Floora-Trust": "/dashboard/admin/trust",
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
  },
  LANDLORD: {
    "My Properties": "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    "Inspection Requests": "/dashboard/inspections",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    "Floora-Trust": "/dashboard/trust",
  },
  AGENT: {
    "My Listings": "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    Inspections: "/dashboard/inspections",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    Settings: "/dashboard/profile",
    "Floora-Trust": "/dashboard/trust",
  },
  AGENCY: {
    Properties: "/dashboard/properties",
    "Add Property": "/dashboard/properties/new",
    Inspections: "/dashboard/inspections",
    Messages: "/dashboard/messages",
    Notifications: "/dashboard/notifications",
    Offers: "/dashboard/offers",
    Settings: "/dashboard/profile",
    "Floora-Trust": "/dashboard/trust",
  },
};

export function getNav(role: Role): NavItem[] {
  return [
    { label: "Home", href: "/" },
    { label: "Overview", href: `/dashboard/${roleSlug[role]}` },
    ...(role !== "ADMIN"
      ? [{ label: "Verification", href: "/dashboard/verification" }]
      : []),
    ...items[role].map((label) => ({ label, href: itemLinks[role]?.[label] })),
  ];
}
