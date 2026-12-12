import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { BlogEditor } from "@/app/dashboard/admin/blog/BlogEditor";

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["ADMIN"]);
  const { id } = await params;
  const isNew = id === "new";

  const categories = await db.blogCategory.findMany({ orderBy: { name: "asc" } });

  let post = null;
  if (!isNew) {
    post = await db.blogPost.findUnique({ where: { id } });
    if (!post) redirect("/dashboard/admin/blog");
  }

  return <BlogEditor post={post} categories={categories} />;
}
