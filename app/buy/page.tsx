import type { Metadata } from "next";
import { ListingsView } from "@/components/ListingsView";
import type { SP } from "@/lib/properties/queries";
import { SITE_URL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Properties for sale in Nigeria",
  alternates: { canonical: `${SITE_URL}/buy` },
  openGraph: { url: `${SITE_URL}/buy` },
};

export default async function BuyPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Buy", href: "/buy" }]} />
      <ListingsView
        title="Properties for sale"
        intro="Houses, land and commercial properties for sale across Nigeria."
        basePath="/buy"
        fixed={{ transactionTypes: ["FOR_SALE"] }}
        searchParams={await searchParams}
      />
    </div>
  );
}