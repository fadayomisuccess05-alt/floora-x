import "server-only";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function makeExcerpt(content: string, fallback?: string | null, max = 180): string {
  if (fallback && fallback.trim()) return fallback.trim().slice(0, max);
  const text = stripHtml(content);
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

export function formatDate(dateStr: string | Date): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return d.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Africa/Lagos",
  });
}

export const BLOG_BASE = SITE_URL;

export function getCanonicalUrl(slug: string): string {
  return `${BLOG_BASE}/blog/${slug}`;
}

export async function uniqueSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugify(title) || "post";
  let slug = base;
  let n = 2;
  for (;;) {
    const existing = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${n++}`;
  }
}

export async function ensureCategory(name: string) {
  const slug = slugify(name);
  if (!slug) return null;
  return db.blogCategory.upsert({
    where: { slug },
    create: { name: name.trim(), slug },
    update: {},
  });
}

export type BlogPostWithRelations = Awaited<ReturnType<typeof getPostBySlug>>;

export async function getPublishedPosts(opts?: {
  take?: number;
  categorySlug?: string;
  search?: string;
}) {
  const take = opts?.take ?? 30;
  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (opts?.categorySlug) where.category = { slug: opts.categorySlug };
  if (opts?.search) {
    where.OR = [
      { title: { contains: opts.search, mode: "insensitive" } },
      { excerpt: { contains: opts.search, mode: "insensitive" } },
      { content: { contains: opts.search, mode: "insensitive" } },
    ];
  }
  return db.blogPost.findMany({
    where: where as never,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take,
    include: {
      author: { select: { id: true, fullName: true, profilePicture: true } },
      category: true,
    },
  });
}

export async function getPostBySlug(slug: string) {
  return db.blogPost.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, fullName: true, profilePicture: true } },
      category: true,
    },
  });
}

export async function getCategoriesWithCounts() {
  const cats = await db.blogCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: { where: { status: "PUBLISHED" } } } } },
  });
  return cats
    .map((c) => ({ ...c, count: c._count.posts }))
    .filter((c) => c.count > 0);
}

export type NavBlogCategory = { name: string; slug: string };

/**
 * Categories for the site-header Blog dropdown: only categories that have at
 * least one published post, most-used first, capped so the dropdown stays tidy.
 */
export async function getBlogNavCategories(): Promise<NavBlogCategory[]> {
  const cats = await db.blogCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: { where: { status: "PUBLISHED" } } } } },
  });
  return cats
    .filter((c) => c._count.posts > 0)
    .sort((a, b) => b._count.posts - a._count.posts)
    .slice(0, 10)
    .map((c) => ({ name: c.name, slug: c.slug }));
}

export async function getAllPostSlugs() {
  return db.blogPost.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getRelatedPosts(postId: string, categoryId?: string | null, take = 3) {
  return db.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: postId },
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take,
    include: {
      author: { select: { id: true, fullName: true } },
      category: true,
    },
  });
}
