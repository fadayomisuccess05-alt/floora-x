import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser(["AGENT", "AGENCY"]);

  if (user.accountType === "AGENT") {
    const p = await db.agentProfile.findUnique({ where: { userId: user.id } });
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Public profile</h1>
          <p className="mt-2 text-ink/75">
            This is what clients see.{" "}
            <Link href={`/agents/${user.id}`} className="font-semibold text-teal hover:underline">View my public page</Link>. It shows in
            the Agents directory once you have a live listing.
          </p>
        </div>
        <ProfileForm
          kind="agent"
          initial={{
            biography: p?.biography ?? "",
            yearsExperience: p?.yearsExperience?.toString() ?? "",
            specialisations: (p?.specialisations ?? []).join(", "),
            cities: (p?.operatingCities ?? []).join(", "),
          }}
        />
      </div>
    );
  }

  const agency = await db.agency.findFirst({ where: { ownerUserId: user.id } });
  if (!agency) return <p className="text-ink/75">Agency not found.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Agency profile</h1>
        <p className="mt-2 text-ink/75">
          This is what clients see.{" "}
          <Link href={`/agencies/${agency.id}`} className="font-semibold text-teal hover:underline">View my public page</Link>. It shows in
          the Agencies directory once you have a live listing.
        </p>
      </div>
      <ProfileForm
        kind="agency"
        initial={{
          description: agency.description ?? "",
          website: agency.website ?? "",
          phone: agency.companyPhone ?? "",
          address: agency.address ?? "",
        }}
      />
    </div>
  );
}