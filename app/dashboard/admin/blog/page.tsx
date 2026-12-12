import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import Link from "next/link";
import { formatDate } from "@/lib/blog";

export default async function AdminBlogPage() {
  await requireUser(["ADMIN"]);

  let posts: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    category: { id: string; name: string } | null;
    author: { fullName: string } | null;
    createdAt: Date;
  }> = [];
  try {
    posts = await db.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { fullName: true } }, category: true },
    }) as typeof posts;
  } catch {
    // tables may not exist yet
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl text-navy">Blog Management</h1>
          <p className="text-sm text-ink/70">Create, edit, and publish articles directly from your database.</p>
        </div>
        <Link
          href="/dashboard/admin/blog/new"
          className="rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-navy transition hover:scale-[1.02]"
        >
          + New Article
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 bg-mist text-xs uppercase text-navy/70">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Author</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5">
            {posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-ink/50">
                  No blog posts found. Click "+ New Article" to write one.
                </td>
              </tr>
            ) : (
              posts.map((p) => (
                <tr key={p.id} className="hover:bg-mist/50">
                  <td className="px-6 py-4 font-semibold text-navy max-w-xs truncate">
                    <Link href={`/dashboard/admin/blog/${p.id}`} className="hover:text-teal">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : p.status === "DRAFT"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-ink/70">{p.category?.name ?? "—"}</td>
                  <td className="px-6 py-4 text-ink/70">{p.author?.fullName ?? "Admin"}</td>
                  <td className="px-6 py-4 text-ink/70 text-xs">{formatDate(p.createdAt)}</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <Link href={`/dashboard/admin/blog/${p.id}`} className="font-semibold text-teal hover:underline">
                      Edit
                    </Link>
                    {p.status === "PUBLISHED" && (
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-navy hover:underline">
                        View
                      </a>
                    )}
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
