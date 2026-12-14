import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/blog",
    "/buy",
    "/rent",
    "/shortlet",
    "/commercial",
    "/land",
    "/agents",
    "/agencies",
    "/contact",
    "/pricing",
    "/privacy",
    "/terms",
    "/help",
  ];

  return staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastmod: new Date(),
    changefreq: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}