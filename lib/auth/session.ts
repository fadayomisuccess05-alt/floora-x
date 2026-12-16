"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import type { Role } from "./types";

export type { Role };

export function useAuth() {
  const { data: session, status } = useSession();
  const user = session?.user;

  const login = async (email: string, password: string) => {
    // redirect: false keeps failures on the login page instead of NextAuth's error page
    const result = await signIn("credentials", { email, password, redirect: false });
    return result;
  };

  const logout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return { user, status, login, logout };
}
