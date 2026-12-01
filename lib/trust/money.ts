// Whole naira, rounded. Basis points: 100 = 1%.
export function computeAmounts(protectedAmount: number, clientBps: number, sellerBps: number) {
  const clientFee = Math.round((protectedAmount * clientBps) / 10000);
  const sellerFee = Math.round((protectedAmount * sellerBps) / 10000);
  return {
    clientFee,
    sellerFee,
    clientPays: protectedAmount + clientFee,
    payout: protectedAmount - sellerFee,
  };
}

export const pct = (bps: number) => `${bps / 100}%`;