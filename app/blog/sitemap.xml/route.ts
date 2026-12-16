import { getAllPostSlugs, BLOG_BASE } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

export async function GET() {
  const base = SITE_URL;
  const iso = (d: Date) => d.toISOString();

  let posts: Awaited<ReturnType<typeof getAllPostSlugs>> = [];
  try {
    posts = await getAllPostSlugs();
  } catch {
    // tables may not exist before migration
  }

  // Blog-specific URLs only (root sitemap handles /buy, /rent, /agents, /agencies)
  const staticUrls = [
    { url: `${base}/blog`, changefreq: "daily", priority: 1.0, lastmod: new Date().toISOString() },
  ];

  const postUrls = posts.map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastmod: iso(p.updatedAt),
    changefreq: "weekly",
    priority: 0.6,
  }));

  // Blog category pages
  let categoryUrls: { url: string; changefreq: string; priority: number; lastmod: string }[] = [];
  try {
    const { db } = await import("@/lib/db");
    const categories = await db.blogCategory.findMany({
      where: { posts: { some: { status: "PUBLISHED" } } },
      select: { slug: true },
    });
    categoryUrls = categories.map((c) => ({
      url: `${base}/blog?category=${c.slug}`,
      lastmod: new Date().toISOString(),
      changefreq: "weekly",
      priority: 0.4,
    }));
  } catch {
    // Ignore errors
  }

  const allUrls = [...staticUrls, ...postUrls, ...categoryUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.url}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}