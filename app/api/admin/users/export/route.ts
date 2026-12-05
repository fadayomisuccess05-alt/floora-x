import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

function csvEscape(v: string | null | undefined): string {
  const s = v == null ? "" : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET() {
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

  const header = ["id", "fullName", "email", "phone", "accountType", "accountStatus", "createdAt", "lastLoginAt"];
  const lines = [header.join(",")];
  for (const u of users) {
    lines.push(
      [
        csvEscape(u.id),
        csvEscape(u.fullName),
        csvEscape(u.email),
        csvEscape(u.phone),
        csvEscape(u.accountType),
        csvEscape(u.accountStatus),
        csvEscape(u.createdAt.toISOString()),
        csvEscape(u.lastLoginAt?.toISOString()),
      ].join(",")
    );
  }

  const body = lines.join("\n") + "\n";
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="floora-x-users-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
