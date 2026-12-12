"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/session";
import { DashboardNav } from "./DashboardNav";
import { getNav, roleLabel } from "@/lib/dashboard-nav";
import { isEnabled } from "@/lib/flags";
import { unreadCount } from "@/lib/messages/unread";
import { getBalance } from "@/lib/points/wallet";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();

  return (
    <div className="mx-auto max-w-7xl md:flex md:gap-6 md:px-4 md:py-8">
      <DashboardNav items={getNav(user?.accountType as any) || []} name={user?.fullName ?? ""} role={user?.accountType ?? ""} />
      <section className="min-w-0 flex-1 px-4 py-6 md:px-0 md:py-0">
        {children}
      </section>
    </div>
  );
}