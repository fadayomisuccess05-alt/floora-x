import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { fmtLagos } from "@/lib/inspections/time";
import { OFFER_EVENT_LABEL } from "@/lib/offers/rules";
import { PERIOD_LABEL, formatNaira } from "@/lib/properties/format";
import { OfferActions } from "./OfferActions";
import { isEnabled } from "@/lib/flags";

export default async function OffersPage() {
  const user = await requireUser();
  const rows = await db.offer.findMany({
    where: { OR: [{ clientId: user.id }, { repId: user.id }] },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      property: { select: { id: true, title: true, city: true } },
      client: { select: { fullName: true } },
      rep: { select: { fullName: true } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  const now = Date.now();
  const trustOn = await isEnabled("trust_enabled");
  const isLive = (o: (typeof rows)[number]) =>
    o.status === "OPEN" && o.expiresAt.getTime() > now;
  const needsMe = rows.filter((o) => isLive(o) && o.proposedById !== user.id);
  const waiting = rows.filter((o) => isLive(o) && o.proposedById === user.id);
  const accepted = rows.filter((o) => o.status === "ACCEPTED");
  const closed = rows.filter((o) => !isLive(o) && o.status !== "ACCEPTED");

  function Card({ o }: { o: (typeof rows)[number] }) {
    const iAmRep = o.repId === user.id;
    const other = iAmRep ? o.client.fullName : o.rep.fullName;
    const live = isLive(o);
    const expired = o.status === "OPEN" && !live;
    const label = expired
      ? "Expired"
      : o.status === "OPEN"
        ? o.proposedById === o.clientId
          ? "Offer"
          : "Counteroffer"
        : o.status.charAt(0) + o.status.slice(1).toLowerCase();
    const period = PERIOD_LABEL[o.pricePeriod];
    const nameOf = (id: string | null) =>
      id === o.clientId
        ? o.client.fullName
        : id === o.repId
          ? o.rep.fullName
          : "System";

    return (
      <div className="rounded-2xl border border-navy/10 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-bold text-navy">
            {formatNaira(Number(o.currentPrice))}
            <span className="text-sm font-medium text-ink/60">{period}</span>
          </p>
          <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-semibold text-navy">
            {label}
          </span>
        </div>
        <p className="mt-1 text-sm text-ink/75">
          <Link
            href={`/property/${o.property.id}`}
            className="font-semibold text-teal hover:underline"
          >
            {o.property.title}
          </Link>{" "}
          &middot; {o.property.city}
        </p>
        <p className="text-sm text-ink/70">
          Asking {formatNaira(Number(o.askingPrice))}
          {period} &middot; {iAmRep ? "Offer from" : "Owner"}: {other}
        </p>
        {o.conditions && (
          <p className="mt-1 text-sm text-ink/70">Conditions: {o.conditions}</p>
        )}
        {live && (
          <p className="mt-1 text-xs text-ink/60">
            Open until {fmtLagos(o.expiresAt)}
          </p>
        )}
        {live && o.proposedById === user.id && (
          <p className="text-xs text-ink/60">Waiting for {other} to respond.</p>
        )}
        {o.status === "ACCEPTED" && (
          <p className="mt-2 rounded-xl bg-teal/10 px-3 py-2 text-sm text-navy">
            Agreed in principle. This is not a completed deal. The transaction
            is completed separately, and Floora-Trust protected payments are
            coming soon.
          </p>
        )}
        {o.status === "ACCEPTED" && trustOn && (
          <Link
            href={`/dashboard/trust/new?offer=${o.id}`}
            className="mt-3 inline-block rounded-full bg-amber px-5 py-2 text-sm font-bold text-navy"
          >
            Start a protected transaction
          </Link>
        )}

        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-navy">
            History
          </summary>
          <ul className="mt-2 space-y-1 text-xs text-ink/70">
            {o.events.map((e) => (
              <li key={e.id}>
                {fmtLagos(e.createdAt)} &middot; {OFFER_EVENT_LABEL[e.type]}
                {e.price ? ` ${formatNaira(Number(e.price))}${period}` : ""}
                {e.actorId ? ` by ${nameOf(e.actorId)}` : ""}
              </li>
            ))}
          </ul>
        </details>

        <OfferActions
          id={o.id}
          asking={Number(o.askingPrice)}
          canRespond={live && o.proposedById !== user.id}
          canWithdraw={live && o.proposedById === user.id}
        />
      </div>
    );
  }

  function Group({ title, items }: { title: string; items: typeof rows }) {
    if (items.length === 0) return null;
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-navy">{title}</h2>
        {items.map((o) => (
          <Card key={o.id} o={o} />
        ))}
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Offers</h1>
        <p className="mt-2 text-ink/75">
          Negotiate prices. Every step is recorded.
        </p>
      </div>

      {rows.length === 0 && (
        <div className="rounded-2xl border border-navy/10 bg-white p-8 text-center text-ink/75">
          No offers yet. Open a property and tap <strong>Make an offer</strong>.{" "}
          <Link href="/buy" className="font-semibold text-teal hover:underline">
            Browse properties
          </Link>
        </div>
      )}

      <Group title="Needs your response" items={needsMe} />
      <Group title="Waiting for the other person" items={waiting} />
      <Group title="Accepted" items={accepted} />
      <Group title="Closed" items={closed} />
    </div>
  );
}
