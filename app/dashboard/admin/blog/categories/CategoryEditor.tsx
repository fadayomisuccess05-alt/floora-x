"use client";

import Link from "next/link";
import { createBlogCategory, updateBlogCategory, deleteBlogCategory } from "./actions";
import { redirect } from "next/navigation";

type CategoryData = {
  id: string;
  name: string;
  slug: string;
  color: string | null;
};

export function BlogCategoryEditor({
  category,
}: {
  category?: CategoryData | null;
}) {
  const isNew = !category;

  async function handleSubmit(formData: FormData) {
    "use server";
    if (isNew) {
      await createBlogCategory(null, formData);
    } else {
      await updateBlogCategory(category.id, null, formData);
    }
    redirect("/dashboard/admin/blog/categories");
  }

  async function handleDelete() {
    "use server";
    if (category) {
      await deleteBlogCategory(category.id);
      redirect("/dashboard/admin/blog/categories");
    }
  }

  const inputCls =
    "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy">
          {isNew ? "New Category" : "Edit Category"}
        </h1>
        <p className="text-sm text-ink/70">
          Categories help organize blog posts. Slug is used in URLs.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold text-navy">
            Name
          </label>
          <input
            id="name"
            name="name"
            defaultValue={category?.name ?? ""}
            required
            minLength={2}
            maxLength={80}
            placeholder="e.g. Market Trends"
            className={inputCls}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="slug" className="block text-sm font-semibold text-navy">
            Slug
          </label>
          <input
            id="slug"
            name="slug"
            defaultValue={category?.slug ?? ""}
            required
            minLength={2}
            maxLength={80}
            pattern="[a-z0-9-]+"
            placeholder="market-trends"
            className={`${inputCls} font-mono text-sm`}
          />
          <p className="text-xs text-ink/50">Lowercase, numbers, hyphens only. Auto-generated from name if left blank.</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="color" className="block text-sm font-semibold text-navy">
            Color (optional)
          </label>
          <input
            id="color"
            name="color"
            type="color"
            defaultValue={category?.color ?? "#0B2545"}
            className="w-full h-10 rounded-xl border border-navy/15 bg-white cursor-pointer"
          />
          <p className="text-xs text-ink/50">Used for category badge/chip styling on the blog.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-navy px-6 py-3 font-bold text-white transition hover:bg-navy/90"
          >
            {isNew ? "Create category" : "Save changes"}
          </button>
          <Link
            href="/dashboard/admin/blog/categories"
            className="rounded-full border border-navy/15 px-6 py-3 font-bold text-navy hover:bg-mist"
          >
            Cancel
          </Link>
          {!isNew && (
            <button
              formAction={handleDelete}
              className="ml-auto rounded-full border border-red-200 bg-red-50 px-6 py-3 font-bold text-red-700 hover:bg-red-100"
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
}