import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatNaira } from "@/lib/properties/format";
import { getProvider } from "@/lib/trust/provider";
import { getTrustSettings } from "@/lib/trust/settings";
import { STATUS_LABEL } from "@/lib/trust/labels";
import { SettingsForm } from "./SettingsForm";

export default async function AdminTrustPage() {
  await requireUser(["ADMIN"]);
  const [settings, rows, funded] = await Promise.all([
    getTrustSettings(),
    db.trustTransaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { client: { select: { fullName: true } }, payee: { select: { fullName: true } } },
    }),
    db.trustTransaction.aggregate({
      where: { status: { in: ["FUNDED", "DISPUTED", "COMPLETED"] } },
      _sum: { protectedAmount: true, clientFee: true, sellerFee: true },
      _count: { _all: true },
    }),
  ]);
  const provider = getProvider();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Floora-Trust</h1>
        <p className="mt-2 text-ink/75">
          Payment mode:{" "}
          <strong className={provider.isTest ? "text-amber" : "text-teal"}>
            {provider.isTest ? "Test (no real money)" : "Licensed partner"}
          </strong>
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-navy p-5 text-white">
          <p className="text-sm text-white/70">Funded transactions</p>
          <p className="mt-1 text-2xl font-bold">{funded._count._all}</p>
        </div>
        <div className="rounded-2xl bg-navy p-5 text-white">
          <p className="text-sm text-white/70">Protected value</p>
          <p className="mt-1 text-2xl font-bold">{formatNaira(Number(funded._sum.protectedAmount ?? 0))}</p>
        </div>
        <div className="rounded-2xl bg-navy p-5 text-white">
          <p className="text-sm text-white/70">Trust fees (both sides)</p>
          <p className="mt-1 text-2xl font-bold">{formatNaira(Number(funded._sum.clientFee ?? 0) + Number(funded._sum.sellerFee ?? 0))}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Settings</h2>
        <SettingsForm
          initial={{
            clientFeePct: String(settings.clientFeeBps / 100),
            sellerFeePct: String(settings.sellerFeeBps / 100),
            maxAmountNaira: String(settings.maxAmountNaira),
            agreementHours: String(settings.agreementHours),
            paymentHours: String(settings.paymentHours),
            confirmationHours: String(settings.confirmationHours),
            evidenceDays: String(settings.evidenceDays),
            decisionDays: String(settings.decisionDays),
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent transactions</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-ink/70">No transactions yet.</p>
        ) : (
          <div className="space-y-3">
            {rows.map((t) => {
              const s = STATUS_LABEL[t.status];
              return (
                <Link key={t.id} href={`/dashboard/trust/${t.id}`} className="block rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-teal">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-navy">{t.propertyTitle}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink/70">
                    {t.reference} &middot; {t.client.fullName} to {t.payee.fullName} &middot; {formatNaira(Number(t.protectedAmount))}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}