import type { Metadata } from "next";
import { ListingsView } from "@/components/ListingsView";
import type { SP } from "@/lib/properties/queries";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shortlet Apartments in Nigeria",
  alternates: { canonical: `${SITE_URL}/shortlet` },
  openGraph: { url: `${SITE_URL}/shortlet` },
};

export default async function ShortletPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  return (
    <ListingsView
      title="Shortlet Apartments"
      intro="Fully furnished apartments for short-term stays across Nigeria."
      basePath="/shortlet"
      fixed={{ transactionTypes: ["SHORT_TERM"] }}
      searchParams={await searchParams}
    />
  );
}
