export const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  AWAITING_AGREEMENT: { label: "Awaiting agreement", cls: "bg-amber/20 text-navy" },
  AWAITING_PAYMENT: { label: "Awaiting payment", cls: "bg-amber/20 text-navy" },
  FUNDED: { label: "Funds held", cls: "bg-teal/15 text-teal" },
  SETTLING: { label: "Settling", cls: "bg-amber/20 text-navy" },
  DISPUTED: { label: "Disputed", cls: "bg-red-100 text-red-700" },
  COMPLETED: { label: "Completed", cls: "bg-teal/15 text-teal" },
  REFUNDED: { label: "Refunded", cls: "bg-navy/10 text-navy" },
  CANCELLED: { label: "Cancelled", cls: "bg-navy/10 text-navy" },
  EXPIRED: { label: "Expired", cls: "bg-navy/10 text-navy" },
};

export const EVENT_LABEL: Record<string, string> = {
  CREATED: "Transaction created",
  ACCEPTED: "Agreement accepted",
  AGREED: "Both parties agreed",
  PAYMENT_STARTED: "Payment started",
  FUNDED: "Payment received and held",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  DUPLICATE_PAYMENT: "Duplicate payment flagged",
  SETTLEMENT_STARTED: "Settlement started",
  SETTLEMENT_FAILED: "Settlement failed, funds still held",
  RELEASED: "Payment released to the payee",
  REFUNDED: "Refund completed",
  REMINDER_SENT: "Reminder sent to the client",
  WINDOW_ENDED: "Confirmation window ended",
};