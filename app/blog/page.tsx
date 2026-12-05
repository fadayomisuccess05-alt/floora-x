import { Metadata } from "next";
import {
  wpClient,
  GET_POSTS,
  GET_CATEGORIES,
  GET_TAGS,
  formatDate,
  WPPost,
  WPCategory,
  WPTag,
} from "@/lib/wordpress";

const POSTS_PER_PAGE = 10;

export const metadata: Metadata = {
  title: "Blog | Floora-X",
  description:
    "Real estate insights, market trends, and guides for buyers, tenants, landlords, and agents in Nigeria.",
  openGraph: {
    title: "Blog | Floora-X",
    description:
      "Real estate insights, market trends, and guides for buyers, tenants, landlords, and agents in Nigeria.",
    type: "website",
  },
};

async function getInitialPosts() {
  const data = await wpClient.request<{
    posts: {
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
      nodes: WPPost[];
    };
  }>(GET_POSTS, { first: POSTS_PER_PAGE } as any);
  return data.posts;
}

async function getCategories() {
  const data = await wpClient.request<{
    categories: {
      nodes: {
        id: string;
        name: string;
        slug: string;
        uri: string;
        count: number;
      }[];
    };
  }>(GET_CATEGORIES, {} as any);
  return data.categories.nodes;
}

async function getTags() {
  const data = await wpClient.request<{
    tags: {
      nodes: {
        id: string;
        name: string;
        slug: string;
        uri: string;
        count: number;
      }[];
    };
  }>(GET_TAGS, {} as any);
  return data.tags.nodes;
}

function PostCard({ post }: { post: WPPost }) {
  const img = post.featuredImage?.node?.sourceUrl;
  const alt = post.featuredImage?.node?.altText || post.title;
  const cat = post.categories.nodes[0];

  return (
    <article className="flex flex-col h-full rounded-2xl border border-navy/10 bg-white overflow-hidden transition hover:border-teal hover:shadow-lg">
      {img && (
        <a
          href={`/blog/${post.slug}`}
          className="relative aspect-video overflow-hidden"
        >
          <img
            src={img}
            alt={alt}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        </a>
      )}
      <div className="flex-1 flex flex-col p-5 space-y-3">
        {cat && (
          <a
            href={`/blog?category=${cat.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
          >
            {cat.name}
          </a>
        )}
        <h2 className="font-bold text-navy line-clamp-2">
          <a href={`/blog/${post.slug}`} className="hover:text-teal transition">
            {post.title}
          </a>
        </h2>
        <p className="text-ink/70 line-clamp-3 text-sm flex-1">
          {post.excerpt.replace(/<[^>]*>/g, "")}
        </p>
        <div className="flex items-center justify-between text-xs text-ink/50 pt-2 border-t border-navy/5">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>· {post.author.node.name}</span>
        </div>
      </div>
    </article>
  );
}

export default async function BlogIndexPage() {
  const [postsData, categories, tags] = await Promise.all([
    getInitialPosts(),
    getCategories(),
    getTags(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Blog</h1>
        <p className="text-lg text-ink/70 max-w-2xl">
          Real estate insights, market trends, and practical guides for anyone
          buying, renting, listing, or working in Nigerian property.
        </p>
      </header>

      {(categories.length > 0 || tags.length > 0) && (
        <nav className="flex flex-wrap gap-2" aria-label="Blog filters">
          {categories.map((c: WPCategory) => (
            <a
              key={c.id}
              href={`/blog?category=${c.slug}`}
              className="rounded-full border border-navy/10 px-3 py-1 text-sm font-medium text-navy hover:border-teal hover:bg-teal/5 transition"
            >
              {c.name} ({c.count})
            </a>
          ))}
          {tags.slice(0, 8).map((t: WPTag) => (
            <a
              key={t.id}
              href={`/blog?tag=${t.slug}`}
              className="rounded-full border border-navy/10 px-3 py-1 text-sm font-medium text-ink/60 hover:border-teal hover:text-teal transition"
            >
              #{t.name}
            </a>
          ))}
        </nav>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {postsData.nodes.map((post: WPPost) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {postsData.pageInfo.hasNextPage && (
        <div className="text-center">
          <a
            href={`/blog/page/2`}
            className="inline-flex items-center gap-2 rounded-full border border-navy/15 px-6 py-3 text-sm font-semibold text-navy hover:border-teal hover:bg-mist transition"
          >
            Load more posts
          </a>
        </div>
      )}
    </div>
  );
}
