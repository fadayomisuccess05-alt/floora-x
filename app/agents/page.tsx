import type { Metadata } from "next";
import { DirectoryView } from "@/components/DirectoryView";
import { listAgents } from "@/lib/professionals";
import { AgentPromoBanner } from "@/components/AgentPromoBanner";
import { SITE_URL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";
import { getCurrentUser } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Find a real estate agent in Nigeria",
  alternates: { canonical: `${SITE_URL}/agents` },
  openGraph: { url: `${SITE_URL}/agents` },
};

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) ?? "";
  const page = Math.min(500, Math.max(1, parseInt((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? "1", 10) || 1));
  const data = await listAgents(q, page);

  // Don't show promo banner for agents/agencies
  const user = await getCurrentUser();
  const showPromo = !user || (user.accountType !== "AGENT" && user.accountType !== "AGENCY");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Agents", href: "/agents" }]} />
      {showPromo && <AgentPromoBanner />}
      <DirectoryView
        title="Find an agent"
        intro="Independent agents with live listings on Floora-X. Look for the verified badges."
        basePath="/agents"
        q={q}
        page={page}
        data={data}
      />
    </div>
  );
}