import "server-only";
import { db } from "@/lib/db";
import { verifiedMap, type Filters } from "@/lib/properties/queries";

export const NO_FILTERS: Filters = {
  q: "",
  category: "",
  minPrice: null,
  maxPrice: null,
  bedrooms: null,
  amenities: [],
  sort: "newest",
  page: 1,
};

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const liveWhere = () => ({
  listingStatus: "PUBLISHED" as const,
  OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
});

export type ProCard = {
  id: string;
  kind: "agent" | "agency";
  name: string;
  place: string;
  count: number;
  idChecked: boolean;
  addressVerified: boolean;
};

const words = (q: string) => q.split(/[,\s]+/).filter(Boolean).slice(0, 4);
const contains = (v: string) => ({ contains: v, mode: "insensitive" as const });

export async function listAgents(q: string, page: number, size = 24) {
  const where = {
    accountType: "AGENT" as const,
    accountStatus: "ACTIVE" as const,
    properties: { some: liveWhere() },
    AND: words(q).map((w) => ({
      OR: [{ fullName: contains(w) }, { city: contains(w) }, { state: contains(w) }],
    })),
  };
  const [total, rows] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * size,
      take: size,
      select: { id: true, fullName: true, city: true, state: true },
    }),
  ]);

  const ids = rows.map((r) => r.id);
  const [counts, vmap] = await Promise.all([
    db.property.groupBy({ by: ["postedById"], where: { postedById: { in: ids }, ...liveWhere() }, _count: { _all: true } }),
    verifiedMap(ids),
  ]);

  const items: ProCard[] = rows.map((r) => ({
    id: r.id,
    kind: "agent",
    name: r.fullName,
    place: [r.city, r.state].filter(Boolean).join(", "),
    count: counts.find((c) => c.postedById === r.id)?._count._all ?? 0,
    idChecked: vmap.get(r.id)?.idChecked ?? false,
    addressVerified: vmap.get(r.id)?.addressVerified ?? false,
  }));
  return { items, total, pages: Math.max(1, Math.ceil(total / size)) };
}

export async function listAgencies(q: string, page: number, size = 24) {
  const where = {
    owner: { accountStatus: "ACTIVE" as const },
    properties: { some: liveWhere() },
    AND: words(q).map((w) => ({
      OR: [{ name: contains(w) }, { city: contains(w) }, { state: contains(w) }],
    })),
  };
  const [total, rows] = await Promise.all([
    db.agency.count({ where }),
    db.agency.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * size,
      take: size,
      select: { id: true, name: true, city: true, state: true, ownerUserId: true },
    }),
  ]);

  const ids = rows.map((r) => r.id);
  const [counts, vmap] = await Promise.all([
    db.property.groupBy({ by: ["agencyId"], where: { agencyId: { in: ids }, ...liveWhere() }, _count: { _all: true } }),
    verifiedMap(rows.map((r) => r.ownerUserId)),
  ]);

  const items: ProCard[] = rows.map((r) => ({
    id: r.id,
    kind: "agency",
    name: r.name,
    place: [r.city, r.state].filter(Boolean).join(", "),
    count: counts.find((c) => c.agencyId === r.id)?._count._all ?? 0,
    idChecked: vmap.get(r.ownerUserId)?.idChecked ?? false,
    addressVerified: vmap.get(r.ownerUserId)?.addressVerified ?? false,
  }));
  return { items, total, pages: Math.max(1, Math.ceil(total / size)) };
}