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

  const conversations = await db.conversation.findMany({
    orderBy: { lastMessageAt: "desc" },
    include: {
      property: { select: { title: true } },
      client: { select: { fullName: true, email: true, accountType: true } },
      recipient: { select: { fullName: true, email: true, accountType: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  const header = [
    "conversationId",
    "status",
    "property",
    "clientName",
    "clientEmail",
    "clientRole",
    "recipientName",
    "recipientEmail",
    "recipientRole",
    "createdAt",
    "lastMessageAt",
    "messageSender",
    "messageBody",
    "messageAt",
  ];
  const lines = [header.join(",")];

  for (const c of conversations) {
    if (c.messages.length === 0) {
      lines.push(
        [
          csvEscape(c.id),
          csvEscape(c.status),
          csvEscape(c.property.title),
          csvEscape(c.client.fullName),
          csvEscape(c.client.email),
          csvEscape(c.client.accountType),
          csvEscape(c.recipient.fullName),
          csvEscape(c.recipient.email),
          csvEscape(c.recipient.accountType),
          csvEscape(c.createdAt.toISOString()),
          csvEscape(c.lastMessageAt.toISOString()),
          "",
          "",
          "",
        ].join(",")
      );
      continue;
    }
    for (const m of c.messages) {
      const sender =
        m.senderId === c.clientId ? c.client.fullName : c.recipient.fullName;
      lines.push(
        [
          csvEscape(c.id),
          csvEscape(c.status),
          csvEscape(c.property.title),
          csvEscape(c.client.fullName),
          csvEscape(c.client.email),
          csvEscape(c.client.accountType),
          csvEscape(c.recipient.fullName),
          csvEscape(c.recipient.email),
          csvEscape(c.recipient.accountType),
          csvEscape(c.createdAt.toISOString()),
          csvEscape(c.lastMessageAt.toISOString()),
          csvEscape(sender),
          csvEscape(m.body),
          csvEscape(m.createdAt.toISOString()),
        ].join(",")
      );
    }
  }

  const body = lines.join("\n") + "\n";
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="floora-x-messages-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
