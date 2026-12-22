import type { Role } from "@/lib/auth/types";
import type { NavDropdownGroup } from "@/components/NavDropdown";

// Navigation group definitions for each main nav item
export const navGroups = {
  buy: [
    {
      label: "Property Types",
      items: [
        { type: "link" as const, label: "Flats & Apartments for Sale", href: "/buy?category=flats-apartments" },
        { type: "link" as const, label: "Houses for Sale", href: "/buy?category=houses" },
        { type: "link" as const, label: "Land for Sale", href: "/buy?category=land" },
        { type: "link" as const, label: "Commercial Property for Sale", href: "/buy?category=commercial" },
        { type: "divider" as const },
        { type: "link" as const, label: "All Properties for Sale", href: "/buy" },
      ],
    },
  ] as NavDropdownGroup[],

  rent: [
    {
      label: "Property Types",
      items: [
        { type: "link" as const, label: "Flats & Apartments for Rent", href: "/rent?category=flats-apartments" },
        { type: "link" as const, label: "Houses for Rent", href: "/rent?category=houses" },
        { type: "link" as const, label: "Office Space for Rent", href: "/rent?category=office-space" },
        { type: "link" as const, label: "Land Lease", href: "/rent?category=land" },
        { type: "link" as const, label: "Commercial Property for Rent", href: "/rent?category=commercial" },
        { type: "divider" as const },
        { type: "link" as const, label: "All Properties for Rent", href: "/rent" },
      ],
    },
  ] as NavDropdownGroup[],

  shortlet: [
    {
      label: "Popular Locations",
      items: [
        { type: "link" as const, label: "Shortlets in Ibadan and Environs", href: "/shortlet?location=ibadan" },
        { type: "link" as const, label: "Shortlets in Lagos", href: "/shortlet?location=lagos" },
        { type: "link" as const, label: "Shortlets in Abuja", href: "/shortlet?location=abuja" },
        { type: "divider" as const },
        { type: "link" as const, label: "All Shortlets", href: "/shortlet" },
      ],
    },
  ] as NavDropdownGroup[],

  agents: [
    {
      label: "For Professionals",
      items: [
        { type: "link" as const, label: "Agent Pricing", href: "/pricing#agents" },
        { type: "divider" as const },
      ],
    },
    {
      label: "By Location",
      items: [
        { type: "link" as const, label: "Real Estate Agents in Lagos", href: "/agents?location=lagos" },
        { type: "link" as const, label: "Real Estate Agents in Abuja", href: "/agents?location=abuja" },
        { type: "link" as const, label: "Real Estate Agents in Rivers", href: "/agents?location=rivers" },
        { type: "divider" as const },
        { type: "link" as const, label: "All Real Estate Agents", href: "/agents" },
      ],
    },
  ] as NavDropdownGroup[],

  agencies: [
    {
      label: "For Professionals",
      items: [
        { type: "link" as const, label: "Agency Pricing", href: "/pricing#agencies" },
        { type: "divider" as const },
      ],
    },
    {
      label: "Browse",
      items: [
        { type: "link" as const, label: "Real Estate Agencies by Location", href: "/agencies?sort=location" },
        { type: "link" as const, label: "All Real Estate Agencies", href: "/agencies" },
      ],
    },
  ] as NavDropdownGroup[],

  blog: [
    {
      label: "Categories",
      items: [
        { type: "link" as const, label: "Property News", href: "/blog?category=property-news" },
        { type: "link" as const, label: "Buying Guides", href: "/blog?category=buying-guides" },
        { type: "link" as const, label: "Renting Guides", href: "/blog?category=renting-guides" },
        { type: "link" as const, label: "Real Estate Investment", href: "/blog?category=investment" },
        { type: "link" as const, label: "Property Management", href: "/blog?category=property-management" },
        { type: "link" as const, label: "Real Estate Guides", href: "/blog?category=real-estate-guides" },
        { type: "divider" as const },
        { type: "link" as const, label: "All Blog Posts", href: "/blog" },
      ],
    },
  ] as NavDropdownGroup[],
};

// Main navigation items for public/guest users
export const publicNavItems = [
  { key: "buy", label: "Buy", href: "/buy", hasDropdown: true },
  { key: "rent", label: "Rent", href: "/rent", hasDropdown: true },
  { key: "shortlet", label: "Shortlet", href: "/shortlet", hasDropdown: true },
  { key: "agents", label: "Agents", href: "/agents", hasDropdown: true },
  { key: "agencies", label: "Agencies", href: "/agencies", hasDropdown: true },
  { key: "blog", label: "Blog", href: "/blog", hasDropdown: true },
] as const;

// Navigation items to show in header for authenticated users based on role
export const getRoleNavItems = (role: Role) => {
  const baseItems = [
    { key: "buy", label: "Buy", href: "/buy", hasDropdown: true },
    { key: "rent", label: "Rent", href: "/rent", hasDropdown: true },
    { key: "shortlet", label: "Shortlet", href: "/shortlet", hasDropdown: true },
  ];

  // Agents and Agencies don't need directory links in main nav
  if (role !== "AGENT" && role !== "AGENCY") {
    baseItems.push(
      { key: "agents", label: "Agents", href: "/agents", hasDropdown: true },
      { key: "agencies", label: "Agencies", href: "/agencies", hasDropdown: true }
    );
  }

  baseItems.push({ key: "blog", label: "Blog", href: "/blog", hasDropdown: true });

  return baseItems;
};

// Role labels for display
export const roleLabels: Record<Role, string> = {
  CLIENT: "Property Seeker",
  LANDLORD: "Landlord",
  AGENT: "Agent",
  AGENCY: "Agency",
  ADMIN: "Administrator",
};

// Dashboard route slugs by role
export const dashboardRoutes: Record<Role, string> = {
  CLIENT: "/dashboard/client",
  LANDLORD: "/dashboard/landlord",
  AGENT: "/dashboard/agent",
  AGENCY: "/dashboard/agency",
  ADMIN: "/dashboard/admin",
};