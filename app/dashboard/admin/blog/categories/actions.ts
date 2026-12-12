"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { slugify } from "@/lib/blog";

const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex code (e.g., #0B2545)").optional().nullable(),
});

async function uniqueCategorySlug(baseSlug: string, excludeId?: string): Promise<string> {
  let slug = baseSlug;
  let n = 2;
  for (;;) {
    const existing = await db.blogCategory.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${baseSlug}-${n++}`;
  }
}

export async function createBlogCategory(_prev: unknown, formData: FormData) {
  await requireUser(["ADMIN"]);
  const data = categorySchema.parse(Object.fromEntries(formData));

  const slug = await uniqueCategorySlug(data.slug);
  const category = await db.blogCategory.create({
    data: { name: data.name.trim(), slug, color: data.color?.trim() || null },
  });
  revalidatePath("/dashboard/admin/blog/categories");
  return { ok: true as const, id: category.id };
}

export async function updateBlogCategory(id: string, _prev: unknown, formData: FormData) {
  await requireUser(["ADMIN"]);
  const data = categorySchema.parse(Object.fromEntries(formData));

  const category = await db.blogCategory.findUnique({ where: { id } });
  if (!category) throw new Error("Category not found");

  const slug = await uniqueCategorySlug(data.slug, id);
  await db.blogCategory.update({
    where: { id },
    data: { name: data.name.trim(), slug, color: data.color?.trim() || null },
  });
  revalidatePath("/dashboard/admin/blog/categories");
  revalidatePath("/dashboard/admin/blog");
  return { ok: true as const, id };
}

export async function deleteBlogCategory(id: string) {
  await requireUser(["ADMIN"]);
  const category = await db.blogCategory.findUnique({ where: { id } });
  if (!category) throw new Error("Category not found");

  // Check if any posts use this category
  const postsCount = await db.blogPost.count({ where: { categoryId: id } });
  if (postsCount > 0) {
    throw new Error(`Cannot delete: ${postsCount} post(s) use this category. Reassign them first.`);
  }

  await db.blogCategory.delete({ where: { id } });
  revalidatePath("/dashboard/admin/blog/categories");
  revalidatePath("/dashboard/admin/blog");
  return { ok: true as const };
}