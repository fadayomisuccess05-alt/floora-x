import "server-only";
import { db } from "@/lib/db";

export type VerifyResult = { status: "success" | "failed" | "pending"; amountNaira: number };

// Everything that talks to a payment partner goes through this interface.
export interface TrustProvider {
  name: string;
  isTest: boolean;
  initiateFunding(input: { reference: string; amountNaira: number; email: string; origin: string }): Promise<{ url: string }>;
  verifyFunding(reference: string): Promise<VerifyResult>;
}

// Test provider: a fake checkout page. No real money moves.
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
};

// Placeholder for the licensed partner. It is filled in when the partner contract is signed.
const partner: TrustProvider = {
  name: "partner",
  isTest: false,
  async initiateFunding() {
    throw new Error("The payment partner is not connected yet.");
  },
  async verifyFunding() {
    throw new Error("The payment partner is not connected yet.");
  },
};

export function getProvider(): TrustProvider {
  return process.env.TRUST_PROVIDER === "partner" ? partner : fake;
}