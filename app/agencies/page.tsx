import type { Metadata } from "next";
import { DirectoryView } from "@/components/DirectoryView";
import { listAgencies } from "@/lib/professionals";
import { AgentPromoBanner } from "@/components/AgentPromoBanner";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Real estate agencies in Nigeria",
  alternates: { canonical: `${SITE_URL}/agencies` },
  openGraph: { url: `${SITE_URL}/agencies` },
};

export default async function AgenciesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) ?? "";
  const page = Math.min(500, Math.max(1, parseInt((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? "1", 10) || 1));
  const data = await listAgencies(q, page);

  return (
    <>
      <AgentPromoBanner />
      <DirectoryView
        title="Find an agency"
        intro="Real estate agencies with live listings on Floora-X."
        basePath="/agencies"
        q={q}
        page={page}
        data={data}
      />
    </>
  );
}