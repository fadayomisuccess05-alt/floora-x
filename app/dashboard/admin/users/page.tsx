import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { roleLabel } from "@/lib/dashboard-nav";
import Link from "next/link";

export default async function AdminUsersPage() {
  await requireUser(["ADMIN"]);

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      accountType: true,
      accountStatus: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy">User sign-ups</h1>
        <a
          href="/api/admin/users/export"
          className="rounded-xl bg-amber px-4 py-2 text-sm font-bold text-navy transition hover:bg-amber/90"
        >
          Export CSV
        </a>
      </div>

      <div className="text-sm text-ink/60">
        {users.length} total user{users.length === 1 ? "" : "s"}. Sorted newest first.
      </div>

      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-mist text-left text-xs font-semibold uppercase text-navy/60">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Signed up</th>
              <th className="px-4 py-3">Last login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-mist/50">
                <td className="px-4 py-3 font-medium text-navy">{u.fullName}</td>
                <td className="px-4 py-3 text-ink">{u.email}</td>
                <td className="px-4 py-3 text-ink/70">{u.phone ?? "—"}</td>
                <td className="px-4 py-3 text-ink/70">{roleLabel[u.accountType]}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    u.accountStatus === "ACTIVE" ? "bg-teal/15 text-teal" : "bg-navy/5 text-navy/60"
                  }`}>
                    {u.accountStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink/70">
                  {u.createdAt.toLocaleDateString("en-NG", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                    timeZone: "Africa/Lagos"
                  })}
                </td>
                <td className="px-4 py-3 text-ink/70">
                  {u.lastLoginAt ? u.lastLoginAt.toLocaleDateString("en-NG", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                    timeZone: "Africa/Lagos"
                  }) : "Never"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}