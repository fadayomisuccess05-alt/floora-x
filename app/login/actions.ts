"use server";

// NextAuth v5 does not export signIn/signOut from the package root —
// they come from the NextAuth() instance configured in the route file.
import { signOut } from "@/app/api/auth/[...nextauth]/route";

export async function logout() {
  await signOut({ redirectTo: "/" });
}