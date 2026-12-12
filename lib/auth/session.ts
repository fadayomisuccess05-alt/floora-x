"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import type { Role } from "./types";

export type { Role };

export function useAuth() {
  const { data: session, status } = useSession();
  const user = session?.user;

  const login = async (email: string, password: string) => {
    const result = await signIn("credentials", { email, password });
    return result;
  };

  const logout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return { user, status, login, logout };
}
