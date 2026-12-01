import "server-only";
import { formatNaira } from "@/lib/properties/format";
import { verifiedMap } from "@/lib/properties/queries";

// Who may take part in a protected transaction, and how large it may be
export async function trustProblems(p: { clientId: string; payeeId: string; amount: number; maxAmount: number }) {
  const map = await verifiedMap([p.clientId, p.payeeId]);
  const client = map.get(p.clientId);
  const payee = map.get(p.payeeId);
  const out: string[] = [];
  if (!client?.idChecked) out.push("The client must complete ID verification before using Floora-Trust.");
  if (!payee?.idChecked) out.push("The owner or agent must complete ID verification before using Floora-Trust.");
  if (!payee?.addressVerified) out.push("The owner or agent must have a verified address before using Floora-Trust.");
  if (p.amount > p.maxAmount) {
    out.push(`Protected transactions are limited to ${formatNaira(p.maxAmount)} for now. This one is ${formatNaira(p.amount)}.`);
  }
  return out;
}