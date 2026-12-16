"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { ReactNode, useEffect } from "react";

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      refetchOnWindowFocus
      refetchInterval={30000}
    >
      <SessionSync />
      {children}
    </SessionProvider>
  );
}

function SessionSync() {
  const { data: session, status, update } = useSession();
  const hasRefetched = sessionStorage.getItem("floora-auth-refetch");

  useEffect(() => {
    // If we just returned from login (flag set), force immediate session refetch
    if (hasRefetched && status === "authenticated") {
      sessionStorage.removeItem("floora-auth-refetch");
      update().then(() => {
        // Force a second update to ensure all components re-render
        setTimeout(() => update(), 50);
      });
    }
  }, [hasRefetched, status, update]);

  return null;
}

// Re-export useSession from next-auth/react for convenience
export { useSession } from "next-auth/react";