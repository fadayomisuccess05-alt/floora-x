export const OFFER_DAYS = [1, 3, 7] as const;
export const MIN_RATIO = 0.25;
export const MAX_RATIO = 1.5;

export function offerRange(asking: number) {
  return { min: Math.ceil(asking * MIN_RATIO), max: Math.floor(asking * MAX_RATIO) };
}

export function validateOfferPrice(price: number, asking: number): string | null {
  if (!Number.isInteger(price) || price <= 0) return "Enter a valid price.";
  const { min, max } = offerRange(asking);
  const fmt = (n: number) => "₦" + n.toLocaleString("en-NG");
  if (price < min) return `The price is too low. Offers must be at least ${fmt(min)}.`;
  if (price > max) return `The price is too high. Offers can be at most ${fmt(max)}.`;
  return null;
}

export const OFFER_EVENT_LABEL: Record<string, string> = {
  PROPOSED: "Offer made",
  COUNTERED: "Counteroffer",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  WITHDRAWN: "Withdrawn",
  EXPIRED: "Expired",
};