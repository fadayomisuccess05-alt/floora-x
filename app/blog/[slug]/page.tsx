import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { wpClient, GET_POST_BY_SLUG, GET_ALL_POST_SLUGS, formatDate, getSeoTitle, getSeoDescription, getSeoImage, getCanonicalUrl, WPPost, WPCategory, WPTag } from "@/lib/wordpress";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const data = await wpClient.request<{ posts: { nodes: { slug: string }[] } }>(
    GET_ALL_POST_SLUGS,
    {},
    { next: { tags: ["blog"], revalidate: 3600 } }
  );
  return data.posts.nodes.map((p: { slug: string }) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await wpClient.request<{ post: WPPost | null }>(
    GET_POST_BY_SLUG,
    { id: slug, idType: "SLUG" },
    { next: { tags: ["blog"], revalidate: 3600 } }
  );
  const post = data.post;
  if (!post) return { title: "Not Found" };

  const title = getSeoTitle(post);
  const description = getSeoDescription(post);
  const image = getSeoImage(post);
  const canonical = getCanonicalUrl(post);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonical,
      publishedTime: post.date,
      modifiedTime: post.modified,
      authors: [post.author.node.name],
      images: image ? [{ url: image }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seo.twitterTitle || title,
      description: post.seo.twitterDescription || description,
      images: post.seo.twitterImage?.sourceUrl || image ? [post.seo.twitterImage?.sourceUrl || image!] : [],
    },
    other: {
      "article:published_time": post.date,
      "article:modified_time": post.modified,
      "article:author": post.author.node.uri,
    },
  };
}

function BlogPostSchema({ post }: { post: WPPost }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt.replace(/<[^>]*>/g, "").slice(0, 300),
    image: getSeoImage(post),
    datePublished: post.date,
    dateModified: post.modified,
    author: {
      "@type": "Person",
      name: post.author.node.name,
      url: post.author.node.uri,
      image: post.author.node.avatar?.url,
    },
    publisher: {
      "@type": "Organization",
      name: "Floora-X",
      logo: {
        "@type": "ImageObject",
        url: "https://floora-x.vercel.app/icon-512.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": getCanonicalUrl(post),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await wpClient.request<{ post: WPPost | null }>(
    GET_POST_BY_SLUG,
    { id: slug, idType: "SLUG" },
    { next: { tags: ["blog"], revalidate: 3600 } }
  );
  const post = data.post;
  if (!post) notFound();

  const img = post.featuredImage?.node?.sourceUrl;
  const imgAlt = post.featuredImage?.node?.altText || post.title;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-8">
      <BlogPostSchema post={post} />

      <header className="space-y-4">
        {post.categories.nodes.length > 0 && (
          <nav className="flex flex-wrap gap-2" aria-label="Categories">
            {post.categories.nodes.map((c: WPCategory) => (
              <a
                key={c.id}
                href={`/blog?category=${c.slug}`}
                className="rounded-full border border-teal/30 bg-teal/5 px-3 py-1 text-xs font-semibold text-teal hover:bg-teal/10 transition"
              >
                {c.name}
              </a>
            ))}
          </nav>
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-navy leading-tight">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-ink/60">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>·</span>
          <a href={post.author.node.uri} className="font-medium text-navy hover:underline">
            {post.author.node.name}
          </a>
          {post.modified !== post.date && (
            <>
              <span>·</span>
              <span>Updated {formatDate(post.modified)}</span>
            </>
          )}
        </div>
      </header>

      {img && (
        <div className="relative aspect-video rounded-2xl overflow-hidden">
          <Image
            src={img}
            alt={imgAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div
        className="prose prose-navy prose-img:rounded-xl prose-img:shadow-sm prose-a:text-teal prose-a:no-underline hover:prose-a:underline prose-headings:text-navy prose-headings:font-bold max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {post.tags.nodes.length > 0 && (
        <footer className="pt-8 border-t border-navy/10">
          <nav className="flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.nodes.map((t: WPTag) => (
              <a
                key={t.id}
                href={`/blog?tag=${t.slug}`}
                className="rounded-full border border-navy/10 px-3 py-1 text-sm font-medium text-ink/60 hover:border-teal hover:text-teal transition"
              >
                #{t.name}
              </a>
            ))}
          </nav>
        </footer>
      )}

      <div className="rounded-2xl bg-mist p-6 space-y-4">
        <p className="font-semibold text-navy">Enjoyed this?</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`/blog`}
            className="rounded-full border border-navy/15 px-4 py-2 text-sm font-semibold text-navy hover:border-teal hover:bg-mist/50 transition"
          >
            Read more posts
          </a>
          <a
            href={`/buy`}
            className="rounded-full bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy/90 transition"
          >
            Browse properties
          </a>
        </div>
      </div>
    </article>
  );
}