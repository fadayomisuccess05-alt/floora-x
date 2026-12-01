import { formatNaira } from "@/lib/properties/format";
import { pct } from "@/lib/trust/money";

type Line = { label: string; amount: number };

export function buildAgreement(a: {
  reference: string;
  clientName: string;
  payeeName: string;
  propertyTitle: string;
  typeLabel: string;
  items: Line[];
  protectedAmount: number;
  clientFee: number;
  clientFeeBps: number;
  clientPays: number;
  sellerFee: number;
  sellerFeeBps: number;
  payout: number;
  conditions: string | null;
  completionText: string;
  paymentHours: number;
  confirmationHours: number;
  evidenceDays: number;
  decisionDays: number;
}) {
  return [
    "FLOORA-TRUST PROTECTED TRANSACTION AGREEMENT",
    `Reference: ${a.reference}`,
    "Draft template. This text is pending legal review.",
    "",
    "1. Parties",
    `Client (the payer): ${a.clientName}`,
    `Payee (the owner or agent receiving the money): ${a.payeeName}`,
    "",
    "2. Property",
    `${a.propertyTitle}`,
    `Type: ${a.typeLabel}`,
    "",
    "3. Amounts",
    ...a.items.map((i) => `${i.label}: ${formatNaira(i.amount)}`),
    `Protected amount: ${formatNaira(a.protectedAmount)}`,
    `Floora-Trust fee paid by the client (${pct(a.clientFeeBps)}): ${formatNaira(a.clientFee)}`,
    `Total the client pays: ${formatNaira(a.clientPays)}`,
    `Floora-Trust fee deducted from the payee (${pct(a.sellerFeeBps)}): ${formatNaira(a.sellerFee)}`,
    `Amount released to the payee: ${formatNaira(a.payout)}`,
    "",
    "4. Agreed conditions",
    a.conditions ?? "None stated.",
    "",
    "5. Handover",
    `Expected handover or completion date: ${a.completionText}`,
    "",
    "6. Payment",
    `The client pays through Floora-Trust within ${a.paymentHours} hours after both parties accept this agreement. The money is held by a licensed partner, not by Floora-X, and is not released because someone asks for it.`,
    "",
    "7. Release",
    `After handover, the client confirms in Floora-X that the agreed conditions were met, and the money is released to the payee. If the client does not respond within ${a.confirmationHours} hours of the expected completion date, reminders are sent and the payee may open a dispute. Silence never releases the money automatically.`,
    "",
    "8. Cancellation and refunds",
    "Before payment, either party may cancel at no cost. After payment and before handover, if the client cancels, the protected amount and the Floora-Trust fee are refunded in full. After handover, refunds are decided under the dispute process.",
    "",
    "9. Disputes",
    `Either party may open a dispute with evidence. Release is paused while a dispute is open. Each side has ${a.evidenceDays} days to submit evidence. A Floora-X administrator reviews it and aims to decide within ${a.decisionDays} days: release to the payee, refund to the client, or a split.`,
    "",
    "10. Records",
    "Messages, payments and decisions linked to this transaction are kept as evidence.",
  ].join("\n");
}