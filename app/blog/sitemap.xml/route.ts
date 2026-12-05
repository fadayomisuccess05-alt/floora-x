import { wpClient, GET_ALL_POST_SLUGS } from "@/lib/wordpress";

export async function GET() {
  const data = await wpClient.request<{ posts: { nodes: { slug: string; modified: string }[] } }>(
    GET_ALL_POST_SLUGS,
    {}
  );

  const base = "https://floora-x.vercel.app";
  const staticUrls = [
    { url: `${base}/blog`, changefreq: "daily", priority: 1.0, lastmod: new Date().toISOString() },
    { url: `${base}/buy`, changefreq: "daily", priority: 0.8, lastmod: new Date().toISOString() },
    { url: `${base}/rent`, changefreq: "daily", priority: 0.8, lastmod: new Date().toISOString() },
    { url: `${base}/agents`, changefreq: "weekly", priority: 0.7, lastmod: new Date().toISOString() },
    { url: `${base}/agencies`, changefreq: "weekly", priority: 0.7, lastmod: new Date().toISOString() },
  ];

  const postUrls = data.posts.nodes.map((p: { slug: string; modified: string }) => ({
    url: `${base}/blog/${p.slug}`,
    lastmod: p.modified,
    changefreq: "weekly",
    priority: 0.6,
  }));

  const allUrls = [...staticUrls, ...postUrls];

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