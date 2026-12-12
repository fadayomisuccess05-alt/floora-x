import Link from "next/link";
import { createBlogPost, updateBlogPost, deleteBlogPost } from "./actions";
import { redirect } from "next/navigation";

type PostData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featuredImageUrl: string | null;
  categoryId: string | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

export function BlogEditor({
  post,
  categories,
}: {
  post?: PostData | null;
  categories: Category[];
}) {
  const isNew = !post;

  async function handleSubmit(formData: FormData) {
    "use server";
    // Determine if new from a hidden field to avoid closure issues
    const isNewPost = formData.get("isNew") === "true";
    const postId = formData.get("postId") as string | null;

    if (isNewPost) {
      await createBlogPost(null, formData);
    } else if (postId) {
      await updateBlogPost(postId, null, formData);
    }
    redirect("/dashboard/admin/blog");
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const postId = formData.get("postId") as string | null;
    if (postId) {
      await deleteBlogPost(postId);
      redirect("/dashboard/admin/blog");
    }
  }

  const inputCls =
    "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy">
          {isNew ? "New Article" : "Edit Article"}
        </h1>
        <p className="text-sm text-ink/70">
          Write in HTML or plain text. Slug is generated automatically from the title.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        {/* Hidden fields to avoid server action closure issues */}
        <input type="hidden" name="isNew" value={isNew ? "true" : "false"} />
        <input type="hidden" name="postId" value={post?.id ?? ""} />

        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-semibold text-navy">
            Title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={post?.title ?? ""}
            required
            minLength={5}
            placeholder="e.g. 7 Things to Know Before Renting in Lagos"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="status" className="block text-sm font-semibold text-navy">
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={post?.status ?? "DRAFT"}
              className={inputCls}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="categoryId" className="block text-sm font-semibold text-navy">
              Category
            </label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={post?.categoryId ?? ""}
              className={inputCls}
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="featuredImageUrl" className="block text-sm font-semibold text-navy">
            Featured image URL
          </label>
          <input
            id="featuredImageUrl"
            name="featuredImageUrl"
            type="url"
            defaultValue={post?.featuredImageUrl ?? ""}
            placeholder="https://images.unsplash.com/... or your CDN URL"
            className={inputCls}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="excerpt" className="block text-sm font-semibold text-navy">
            Excerpt (optional)
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            defaultValue={post?.excerpt ?? ""}
            rows={3}
            placeholder="Short 1-2 sentence preview for the listing card and SEO description"
            className={inputCls}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="content" className="block text-sm font-semibold text-navy">
            Content (HTML)
          </label>
          <textarea
            id="content"
            name="content"
            defaultValue={post?.content ?? ""}
            required
            rows={18}
            placeholder="<p>Write your article here...</p>&#10;&#10;<h2>A Subheading</h2>&#10;<p>More details...</p>"
            className={`${inputCls} font-mono text-sm`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-navy px-6 py-3 font-bold text-white transition hover:bg-navy/90"
          >
            {isNew ? "Create article" : "Save changes"}
          </button>
          <Link
            href="/dashboard/admin/blog"
            className="rounded-full border border-navy/15 px-6 py-3 font-bold text-navy hover:bg-mist"
          >
            Cancel
          </Link>
          {!isNew && (
            <form action={handleDelete}>
              <input type="hidden" name="postId" value={post?.id ?? ""} />
              <button
                type="submit"
                className="ml-auto rounded-full border border-red-200 bg-red-50 px-6 py-3 font-bold text-red-700 hover:bg-red-100"
              >
                Delete
              </button>
            </form>
          )}
        </div>
      </form>
    </div>
  );
}
