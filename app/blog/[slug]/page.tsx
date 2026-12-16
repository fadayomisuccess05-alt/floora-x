import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getPostBySlug, getAllPostSlugs, formatDate, makeExcerpt, getRelatedPosts, getCanonicalUrl } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { BlogBreadcrumb } from "@/components/Breadcrumb";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const slugs = await getAllPostSlugs();
    return slugs.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  if (!post) return { title: "Not Found" };

  const title = post.title;
  const description = makeExcerpt(post.content, post.excerpt, 160);
  const canonical = getCanonicalUrl(post.slug);
  const image = post.featuredImageUrl ?? undefined;

  return {
    title: `${title} | Floora-X Blog`,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonical,
      publishedTime: post.publishedAt?.toISOString() ?? post.createdAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author.fullName],
      images: image ? [{ url: image }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
  };
}

function BlogPostSchema({ post, canonical }: { post: NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>; canonical: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: makeExcerpt(post.content, post.excerpt, 300),
    image: post.featuredImageUrl ?? undefined,
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: post.author.fullName,
      image: post.author.profilePicture ?? undefined,
    },
    publisher: {
      "@type": "Organization",
      name: "Floora-X",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  if (!post || post.status !== "PUBLISHED") notFound();

  const related = await getRelatedPosts(post.id, post.categoryId, 3).catch(() => []);

  const canonical = getCanonicalUrl(post.slug);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-8">
      <BlogPostSchema post={post} canonical={canonical} />

      <BlogBreadcrumb
        postTitle={post.title}
        categoryName={post.category?.name}
        categorySlug={post.category?.slug}
      />

      <header className="space-y-4">
        {post.category && (
          <nav className="flex flex-wrap gap-2" aria-label="Categories">
            <a
              href={`/blog?category=${post.category.slug}`}
              className="rounded-full border border-teal/30 bg-teal/5 px-3 py-1 text-xs font-semibold text-teal hover:bg-teal/10 transition"
            >
              {post.category.name}
            </a>
          </nav>
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-navy leading-tight">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-ink/60">
          <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>
            {formatDate(post.publishedAt ?? post.createdAt)}
          </time>
          <span>·</span>
          <span className="font-medium text-navy">{post.author.fullName}</span>
          {post.updatedAt.getTime() !== post.createdAt.getTime() && (
            <>
              <span>·</span>
              <span>Updated {formatDate(post.updatedAt)}</span>
            </>
          )}
        </div>
      </header>

      {post.featuredImageUrl && (
        <div className="relative aspect-video rounded-2xl overflow-hidden">
          <Image
            src={post.featuredImageUrl}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
            unoptimized={post.featuredImageUrl.startsWith("http")}
          />
        </div>
      )}

      <div
        className="prose prose-navy prose-img:rounded-xl prose-img:shadow-sm prose-a:text-teal prose-a:no-underline hover:prose-a:underline prose-headings:text-navy prose-headings:font-bold max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {related.length > 0 && (
        <section className="pt-8 border-t border-navy/10 space-y-4">
          <h2 className="text-xl font-bold text-navy">Related articles</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <a key={r.id} href={`/blog/${r.slug}`} className="group rounded-xl border border-navy/10 bg-white p-4 hover:border-teal transition">
                {r.featuredImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.featuredImageUrl} alt={r.title} className="aspect-video w-full rounded-lg object-cover mb-3" loading="lazy" />
                )}
                <p className="font-semibold text-navy group-hover:text-teal line-clamp-2">{r.title}</p>
                <p className="text-xs text-ink/50 mt-1">{formatDate(r.publishedAt ?? r.createdAt)}</p>
              </a>
            ))}
          </div>
        </section>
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
