"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { slugify, uniqueSlug } from "@/lib/blog";

const blogSchema = z.object({
  title: z.string().min(5),
  content: z.string().min(10),
  excerpt: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  categoryId: z.string().optional(),
  featuredImageUrl: z.string().optional(),
});

async function toData(data: z.infer<typeof blogSchema>, existing?: { id: string; slug: string; publishedAt: Date | null }) {
  const { categoryId, ...rest } = data;
  return {
    ...rest,
    slug: await uniqueSlug(data.title, existing?.id),
    categoryId: categoryId || null,
    excerpt: data.excerpt?.trim() ? data.excerpt.trim() : null,
    featuredImageUrl: data.featuredImageUrl?.trim() ? data.featuredImageUrl.trim() : null,
    publishedAt:
      data.status === "PUBLISHED"
        ? existing?.publishedAt ?? new Date()
        : null,
  };
}

// Form actions (bound to forms in editor, return state for useActionState)
export async function createBlogPost(_prev: unknown, formData: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const data = blogSchema.parse(Object.fromEntries(formData));

  const post = await db.blogPost.create({
    data: { ...(await toData(data)), authorId: admin.id },
  });
  revalidatePath("/blog");
  revalidatePath("/dashboard/admin/blog");
  return { ok: true as const, id: post.id };
}

export async function updateBlogPost(id: string, _prev: unknown, formData: FormData) {
  await requireUser(["ADMIN"]);
  const data = blogSchema.parse(Object.fromEntries(formData));

  const post = await db.blogPost.findUnique({ where: { id } });
  if (!post) throw new Error("Post not found");

  await db.blogPost.update({
    where: { id },
    data: await toData(data, post),
  });
  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/dashboard/admin/blog");
  return { ok: true as const, id };
}

export async function deleteBlogPost(id: string) {
  await requireUser(["ADMIN"]);
  await db.blogPost.delete({ where: { id } });
  revalidatePath("/blog");
  revalidatePath("/dashboard/admin/blog");
  return { ok: true as const };
}
