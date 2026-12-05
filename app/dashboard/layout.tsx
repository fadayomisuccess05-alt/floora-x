import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getNav, roleLabel } from "@/lib/dashboard-nav";
import { isEnabled } from "@/lib/flags";
import { unreadCount } from "@/lib/messages/unread";
import { getBalance } from "@/lib/points/wallet";
import Link from "next/link";
import { DashboardNav } from "./DashboardNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const mine = { OR: [{ clientId: user.id }, { repId: user.id }] };

  const [unreadMessages, unreadNotes, inspectionAsks, offerAsks, creditsOn, balance] = await Promise.all([
    unreadCount(user.id),
    db.notification.count({ where: { userId: user.id, readAt: null } }),
    // Inspection requests waiting for this person's answer
    db.inspection.count({
      where: { status: { in: ["PENDING", "RESCHEDULED"] }, proposedById: { not: user.id }, ...mine },
    }),
    // Offers waiting for this person's answer
    db.offer.count({
      where: { status: "OPEN", expiresAt: { gt: new Date() }, proposedById: { not: user.id }, ...mine },
    }),
    isEnabled("credits_enabled"),
    getBalance(user.id),
  ]);

  const nav = getNav(user.accountType).map((i) =>
    i.label === "Messages"
      ? { ...i, badge: unreadMessages }
      : i.label === "Notifications"
        ? { ...i, badge: unreadNotes }
        : i.label === "Inspections" || i.label === "Inspection Requests"
          ? { ...i, badge: inspectionAsks }
          : i.label === "Offers"
            ? { ...i, badge: offerAsks }
            : i
  );
  if (creditsOn && user.accountType !== "ADMIN") {
    // Move "Points" to the top of the sidebar (right after Overview)
    const overviewIdx = nav.findIndex((i) => i.label === "Overview");
    const insertAt = overviewIdx >= 0 ? overviewIdx + 1 : 0;
    nav.splice(insertAt, 0, { label: "Points", href: "/dashboard/points" });
  }

  return (
    <div className="mx-auto max-w-7xl md:flex md:gap-6 md:px-4 md:py-8">
      <DashboardNav items={nav} name={user.fullName} role={roleLabel[user.accountType]} />
      <section className="min-w-0 flex-1 px-4 py-6 md:px-0 md:py-0">
        {creditsOn && user.accountType !== "ADMIN" && (
          <div className="mb-4 flex justify-end">
            <Link
              href="/dashboard/points"
              className="inline-flex items-center gap-2 rounded-full border border-amber/40 bg-amber/10 px-4 py-1.5 text-sm font-semibold text-navy transition hover:bg-amber/20"
            >
              <span className="text-xs uppercase tracking-wide text-navy/60">Points</span>
              <span className="font-bold text-navy">{balance.toLocaleString()}</span>
            </Link>
          </div>
        )}
        {children}
      </section>
    </div>
  );
}