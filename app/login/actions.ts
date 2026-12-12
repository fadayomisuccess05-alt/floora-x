"use server";

// NextAuth v5 does not export signIn/signOut from the package root —
// they come from the NextAuth() instance configured in the route file.
import { signIn, signOut } from "@/app/api/auth/[...nextauth]/route";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/auth/types";

export async function login(_prev: FormState, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Enter your email and password.", fieldErrors: { email: ["Enter your email and password."] } };

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
    return { error: undefined, fieldErrors: undefined };
  } catch (error) {
    // NextAuth v5: auth failures and successful redirects BOTH throw.
    // AuthError (incl. CredentialsSignin) → show friendly message.
    // NEXT_REDIRECT errors must be re-thrown so the redirect happens.
    if (error instanceof AuthError) {
      console.log(`[login] Sign-in failed (${error.type}) for email: ${email}`);
      return { error: "Wrong email or password, or your email isn't confirmed yet." };
    }
    throw error; // re-throw redirect errors and anything unexpected
  }
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}