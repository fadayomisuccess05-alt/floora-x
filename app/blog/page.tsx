import { Metadata } from "next";
import { formatDate, makeExcerpt, getPublishedPosts, getCategoriesWithCounts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Floora-X Real Estate Blog | Property News, Guides & Insights in Nigeria",
  description:
    "Explore the Floora-X real estate blog for Nigerian property news, buying and renting guides, investment tips, property management advice and expert insights.",
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: "Floora-X Real Estate Blog | Property News, Guides & Insights in Nigeria",
    description:
      "Explore the Floora-X real estate blog for Nigerian property news, buying and renting guides, investment tips, property management advice and expert insights.",
    type: "website",
    url: `${SITE_URL}/blog`,
    siteName: "Floora-X",
  },
  twitter: {
    card: "summary_large_image",
    title: "Floora-X Real Estate Blog | Property News, Guides & Insights in Nigeria",
    description:
      "Explore the Floora-X real estate blog for Nigerian property news, buying and renting guides, investment tips, property management advice and expert insights.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const POSTS_PER_PAGE = 10;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  let posts: Awaited<ReturnType<typeof getPublishedPosts>> = [];
  let categories: Awaited<ReturnType<typeof getCategoriesWithCounts>> = [];
  try {
    [posts, categories] = await Promise.all([
      getPublishedPosts({ take: POSTS_PER_PAGE * page, categorySlug: params.category, search: params.search }),
      getCategoriesWithCounts(),
    ]);
  } catch {
    // DB may not have blog tables before migration — show empty state
  }
  const visible = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const hasNext = posts.length > page * POSTS_PER_PAGE;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 space-y-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }]} />
      <header className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Blog</h1>
        <p className="text-lg text-ink/70 max-w-2xl">
          Real estate insights, market trends, and practical guides for anyone
          buying, renting, listing, or working in Nigerian property.
        </p>
        <form action="/blog" method="GET" className="flex max-w-md gap-2">
          {params.category && <input type="hidden" name="category" value={params.category} />}
          <input
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Search articles..."
            className="flex-1 rounded-full border border-navy/15 px-4 py-2 text-sm focus:border-teal focus:outline-none"
          />
          <button type="submit" className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white">Search</button>
        </form>
      </header>

      {categories.length > 0 && (
        <nav className="flex flex-wrap gap-2" aria-label="Blog filters">
          <a
            href="/blog"
            className={`rounded-full border px-3 py-1 text-sm font-medium transition ${!params.category ? "border-teal bg-teal/5 text-navy" : "border-navy/10 text-navy hover:border-teal"}`}
          >
            All
          </a>
          {categories.map((c) => (
            <a
              key={c.id}
              href={`/blog?category=${c.slug}`}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition ${params.category === c.slug ? "border-teal bg-teal/5 text-navy" : "border-navy/10 text-navy hover:border-teal hover:bg-teal/5"}`}
            >
              {c.name} ({c.count})
            </a>
          ))}
        </nav>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy/20 p-10 text-center text-ink/60">
          <p className="font-semibold text-navy">No articles yet</p>
          <p className="text-sm mt-1">Check back soon — new guides are on the way.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <article
              key={post.id}
              className="flex flex-col h-full rounded-2xl border border-navy/10 bg-white overflow-hidden transition hover:border-teal hover:shadow-lg"
            >
              {post.featuredImageUrl && (
                <a href={`/blog/${post.slug}`} className="relative aspect-video overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.featuredImageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                </a>
              )}
              <div className="flex-1 flex flex-col p-5 space-y-3">
                {post.category && (
                  <a
                    href={`/blog?category=${post.category.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
                  >
                    {post.category.name}
                  </a>
                )}
                <h2 className="font-bold text-navy line-clamp-2">
                  <a href={`/blog/${post.slug}`} className="hover:text-teal transition">
                    {post.title}
                  </a>
                </h2>
                <p className="text-ink/70 line-clamp-3 text-sm flex-1">
                  {makeExcerpt(post.content ?? "", post.excerpt)}
                </p>
                <div className="flex items-center justify-between text-xs text-ink/50 pt-2 border-t border-navy/5">
                  <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>
                    {formatDate(post.publishedAt ?? post.createdAt)}
                  </time>
                  {post.author && <span>· {post.author.fullName}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {hasNext && (
        <div className="text-center">
          <a
            href={`/blog?${params.category ? `category=${params.category}&` : ""}${params.search ? `search=${encodeURIComponent(params.search)}&` : ""}page=${page + 1}`}
            className="inline-flex items-center gap-2 rounded-full border border-navy/15 px-6 py-3 text-sm font-semibold text-navy hover:border-teal hover:bg-mist transition"
          >
            Load more posts
          </a>
        </div>
      )}
    </div>
  );
}
