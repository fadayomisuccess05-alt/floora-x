import type { Metadata } from "next";
import { ListingsView } from "@/components/ListingsView";
import type { SP } from "@/lib/properties/queries";
import { SITE_URL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Properties for rent in Nigeria",
  alternates: { canonical: `${SITE_URL}/rent` },
  openGraph: { url: `${SITE_URL}/rent` },
};

export default async function RentPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Rent", href: "/rent" }]} />
      <ListingsView
        title="Properties for rent"
        intro="Apartments, houses and spaces to rent or lease across Nigeria."
        basePath="/rent"
        fixed={{ transactionTypes: ["FOR_RENT", "SHORT_TERM", "LEASE"] }}
        searchParams={await searchParams}
      />
    </div>
  );
}