import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { BlogCategoryEditor } from "@/app/dashboard/admin/blog/categories/CategoryEditor";

export default async function EditBlogCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["ADMIN"]);
  const { id } = await params;
  const isNew = id === "new";

  let category = null;
  if (!isNew) {
    category = await db.blogCategory.findUnique({ where: { id } });
    if (!category) redirect("/dashboard/admin/blog/categories");
  }

  return <BlogCategoryEditor category={category} />;
}