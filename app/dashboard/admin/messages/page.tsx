import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import Link from "next/link";

const STATUS: Record<string, string> = {
  NEW: "New",
  READ: "Seen",
  RESPONDED: "Replied",
  CLOSED: "Closed",
};

const when = (d: Date) =>
  d.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });

export default async function AdminMessagesPage() {
  await requireUser(["ADMIN"]);

  const conversations = await db.conversation.findMany({
    orderBy: { lastMessageAt: "desc" },
    take: 200,
    include: {
      property: { select: { title: true } },
      client: { select: { fullName: true, email: true, accountType: true } },
      recipient: { select: { fullName: true, email: true, accountType: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 1000 },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">All conversations</h1>
          <p className="mt-1 text-sm text-ink/70">
            Admin view of every client ↔ agent/agency/landlord thread. {conversations.length} total.
          </p>
        </div>
        <a
          href="/api/admin/messages/export"
          className="rounded-xl bg-amber px-4 py-2 text-sm font-bold text-navy transition hover:bg-amber/90"
        >
          Export CSV
        </a>
      </div>

      {conversations.length === 0 ? (
        <div className="rounded-2xl border border-navy/10 bg-white p-8 text-center text-ink/75">
          No conversations yet.
        </div>
      ) : (
        <div className="space-y-6">
          {conversations.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-navy/10 bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy/5 pb-3">
                <div className="min-w-0">
                  <p className="font-bold text-navy">
                    {c.client.fullName}{" "}
                    <span className="text-sm font-medium capitalize text-ink/60">
                      &middot; {c.client.accountType.toLowerCase()}
                    </span>
                    {"  ↔  "}
                    {c.recipient.fullName}{" "}
                    <span className="text-sm font-medium capitalize text-ink/60">
                      &middot; {c.recipient.accountType.toLowerCase()}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-ink/70">
                    Property: <span className="font-medium text-navy">{c.property.title}</span>
                  </p>
                  <p className="text-xs text-ink/50">
                    {c.client.email} &nbsp;·&nbsp; {c.recipient.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy">
                    {STATUS[c.status] ?? c.status}
                  </span>
                  <span className="text-xs text-ink/60">{when(c.lastMessageAt)}</span>
                </div>
              </div>

              <div className="space-y-2">
                {c.messages.map((m) => {
                  const sender =
                    m.senderId === c.clientId ? c.client.fullName : c.recipient.fullName;
                  return (
                    <div key={m.id} className="rounded-xl bg-mist/60 px-3 py-2">
                      <p className="text-xs font-semibold text-navy/70">
                        {sender} &middot; {when(m.createdAt)}
                      </p>
                      <p className="mt-0.5 whitespace-pre-line break-words text-sm text-ink">
                        {m.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
