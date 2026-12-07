import type { Metadata } from "next";
import { ListingsView } from "@/components/ListingsView";
import type { SP } from "@/lib/properties/queries";

export const metadata: Metadata = {
  title: "Shortlet Apartments in Nigeria",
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
