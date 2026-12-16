import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/about",
    "/blog",
    "/buy",
    "/rent",
    "/shortlet",
    "/agents",
    "/agencies",
    "/contact",
    "/pricing",
    "/privacy",
    "/terms",
    "/help",
  ];

  const staticEntries = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastmod: new Date(),
    changefreq: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Dynamic routes - fetch from database
  let dynamicEntries: MetadataRoute.Sitemap = [];

  try {
    // Published property pages
    const properties = await db.property.findMany({
      where: {
        listingStatus: "PUBLISHED",
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      select: { id: true, updatedAt: true },
      take: 10000, // Reasonable limit
    });

    const propertyEntries = properties.map((p) => ({
      url: `${SITE_URL}/property/${p.id}`,
      lastmod: p.updatedAt,
      changefreq: "weekly" as const,
      priority: 0.6,
    }));

    // Active agent profiles
    const agents = await db.user.findMany({
      where: {
        accountType: "AGENT",
        accountStatus: "ACTIVE",
        properties: {
          some: {
            listingStatus: "PUBLISHED",
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
        },
      },
      select: { id: true, updatedAt: true },
    });

    const agentEntries = agents.map((a) => ({
      url: `${SITE_URL}/agents/${a.id}`,
      lastmod: a.updatedAt,
      changefreq: "weekly" as const,
      priority: 0.5,
    }));

    // Active agency profiles
    const agencies = await db.agency.findMany({
      where: {
        owner: { accountStatus: "ACTIVE" },
        properties: {
          some: {
            listingStatus: "PUBLISHED",
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
        },
      },
      select: { id: true, createdAt: true },
    });

    const agencyEntries = agencies.map((a) => ({
      url: `${SITE_URL}/agencies/${a.id}`,
      lastmod: a.createdAt,
      changefreq: "weekly" as const,
      priority: 0.5,
    }));

    // Published blog posts
    const blogPosts = await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });

    const blogEntries = blogPosts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastmod: p.updatedAt,
      changefreq: "weekly" as const,
      priority: 0.6,
    }));

    // Blog category pages (if they have published posts)
    const blogCategories = await db.blogCategory.findMany({
      where: {
        posts: {
          some: { status: "PUBLISHED" },
        },
      },
      select: { slug: true },
    });

    const categoryEntries = blogCategories.map((c) => ({
      url: `${SITE_URL}/blog?category=${c.slug}`,
      lastmod: new Date(),
      changefreq: "weekly" as const,
      priority: 0.4,
    }));

    dynamicEntries = [
      ...propertyEntries,
      ...agentEntries,
      ...agencyEntries,
      ...blogEntries,
      ...categoryEntries,
    ];
  } catch (error) {
    console.error("Sitemap generation error:", error);
    // Return static entries only if DB fetch fails
  }

  return [...staticEntries, ...dynamicEntries];
}