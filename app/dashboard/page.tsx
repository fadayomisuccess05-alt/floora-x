import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";

export default async function DashboardIndex() {
  const user = await requireUser();
  redirect("/");
}
