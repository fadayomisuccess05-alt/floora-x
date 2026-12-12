import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import Link from "next/link";
import { BlogCategoryEditor } from "./CategoryEditor";

export default async function AdminBlogCategoriesPage() {
  await requireUser(["ADMIN"]);

  let categories: Array<{
    id: string;
    name: string;
    slug: string;
    color: string | null;
    createdAt: Date;
    _count: { posts: number };
  }> = [];
  try {
    categories = await db.blogCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    }) as typeof categories;
  } catch {
    // tables may not exist yet
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl text-navy">Blog Categories</h1>
          <p className="text-sm text-ink/70">Manage categories for blog posts.</p>
        </div>
        <Link
          href="/dashboard/admin/blog/categories/new"
          className="rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-navy transition hover:scale-[1.02]"
        >
          + New Category
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 bg-mist text-xs uppercase text-navy/70">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Slug</th>
              <th className="px-6 py-4">Color</th>
              <th className="px-6 py-4">Posts</th>
              <th className="px-6 py-4">Created</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-ink/50">
                  No categories yet. Click "+ New Category" to create one.
                </td>
              </tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id} className="hover:bg-mist/50">
                  <td className="px-6 py-4 font-semibold text-navy">{c.name}</td>
                  <td className="px-6 py-4 text-ink/60 font-mono text-sm">{c.slug}</td>
                  <td className="px-6 py-4">
                    {c.color && (
                      <span
                        className="inline-flex items-center gap-2 rounded px-2 py-0.5 text-xs font-mono"
                        style={{ backgroundColor: c.color + "20", color: c.color }}
                      >
                        <span className="h-3 w-3 rounded" style={{ backgroundColor: c.color }} />
                        {c.color}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-ink/70">{c._count.posts}</td>
                  <td className="px-6 py-4 text-ink/70 text-xs">{c.createdAt.toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <Link
                      href={`/dashboard/admin/blog/categories/${c.id}`}
                      className="font-semibold text-teal hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}