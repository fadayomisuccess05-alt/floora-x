import "server-only";
import { Role } from "@/lib/auth/types";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  return db.user.findUnique({
    where: { id: session.user.id },
  });
}

export async function requireUser(roles?: Role[]) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.accountStatus !== "ACTIVE") {
    redirect("/login?message=suspended");
  }

  if (roles && !roles.includes(user.accountType)) {
    redirect("/dashboard");
  }

  return user;
}
