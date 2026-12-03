import "server-only";
import { db } from "@/lib/db";

export type VerifyResult = { status: "success" | "failed" | "pending"; amountNaira: number };

// Everything that talks to a payment partner goes through this interface.
export interface TrustProvider {
  name: string;
  isTest: boolean;
  initiateFunding(input: { reference: string; amountNaira: number; email: string; origin: string }): Promise<{ url: string }>;
  verifyFunding(reference: string): Promise<VerifyResult>;
  // Tell the partner to pay out and/or refund held money
  executeSettlement(input: {
    reference: string;
    transactionReference: string;
    payoutNaira: number;
    refundNaira: number;
  }): Promise<void>;
  verifySettlement(reference: string): Promise<{ status: "success" | "failed" | "pending" }>;
}

// Test provider: no real money moves.
const fake: TrustProvider = {
  name: "test",
  isTest: true,
  async initiateFunding({ reference, origin }) {
    return { url: `${origin}/dashboard/trust/fake-pay?ref=${encodeURIComponent(reference)}` };
  },
  async verifyFunding(reference) {
    const f = await db.trustFunding.findUnique({ where: { reference } });
    if (!f) return { status: "failed", amountNaira: 0 };
    if (f.providerStatus === "paid") return { status: "success", amountNaira: Number(f.amountNaira) };
    if (f.providerStatus === "failed") return { status: "failed", amountNaira: 0 };
    return { status: "pending", amountNaira: 0 };
  },
  async executeSettlement({ reference }) {
    await db.trustSettlement.update({ where: { reference }, data: { providerStatus: "done" } });
  },
  async verifySettlement(reference) {
    const s = await db.trustSettlement.findUnique({ where: { reference } });
    if (!s) return { status: "failed" };
    if (s.providerStatus === "done") return { status: "success" };
    if (s.providerStatus === "failed") return { status: "failed" };
    return { status: "pending" };
  },
};

// Placeholder for the licensed partner. It is filled in when the partner contract is signed.
const notConnected = () => new Error("The payment partner is not connected yet.");
const partner: TrustProvider = {
  name: "partner",
  isTest: false,
  async initiateFunding() { throw notConnected(); },
  async verifyFunding() { throw notConnected(); },
  async executeSettlement() { throw notConnected(); },
  async verifySettlement() { throw notConnected(); },
};

export function getProvider(): TrustProvider {
  return process.env.TRUST_PROVIDER === "partner" ? partner : fake;
}