"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { processReferralRegistration } from "@/lib/referrals";
import type { FormState } from "@/lib/auth/types";

const schema = z.object({
  accountType: z.enum(["CLIENT", "LANDLORD", "AGENT", "AGENCY"]),
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a valid Nigerian phone number"),
  password: z.string().min(8, "At least 8 characters").max(72),
  state: z.string().trim().min(1, "Choose your state").max(50),
  city: z.string().trim().min(1, "Enter your city").max(60),
  agencyName: z.string().trim().max(120).optional(),
  referralCode: z.string().trim().optional(), // Optional referral code from URL
});

export async function register(_prev: FormState, formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const {
    accountType,
    fullName,
    email,
    phone,
    password,
    state,
    city,
    agencyName,
    referralCode,
  } = parsed.data;

  if (accountType === "AGENCY" && !agencyName) {
    return { error: "Enter your agency name.", fieldErrors: { agencyName: ["Required"] } };
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        id: crypto.randomUUID(),
        fullName,
        email,
        phone,
        accountType,
        state,
        city,
        emailVerified: true,  // Auto-verify on registration to avoid email rate limits
        passwordHash: hashedPassword,
      },
    });

    // Create related records based on account type
    if (accountType === "AGENT") {
      await db.agentProfile.create({ data: { userId: user.id } });
    }
    if (accountType === "LANDLORD") {
      await db.landlordProfile.create({ data: { userId: user.id } });
    }
    if (accountType === "AGENCY") {
      const agency = await db.agency.create({
        data: {
          name: agencyName!,
          companyEmail: email,
          companyPhone: phone,
          state,
          city,
          ownerUserId: user.id,
        },
      });
      await db.agencyMembership.create({
        data: {
          agencyId: agency.id,
          userId: user.id,
          role: "OWNER",
          status: "ACTIVE",
          joinedAt: new Date(),
        },
      });
    }

    // Process referral if code was provided
    if (referralCode) {
      try {
        await processReferralRegistration(referralCode, user.id, accountType);
      } catch (refErr) {
        console.error("Referral processing failed:", refErr);
        // Don't fail registration if referral processing fails
      }
    }
  } catch (error: any) {
    // Handle Prisma unique constraint errors (duplicate email/phone)
    if (error.code === "P2002") {
      const targets = (error.meta?.target as string[]) || [];
      if (targets.includes("email")) {
        return { error: "An account with this email already exists.", fieldErrors: { email: ["Email already in use"] } };
      }
      if (targets.includes("phone")) {
        return { error: "An account with this phone number already exists.", fieldErrors: { phone: ["Phone number already in use"] } };
      }
      return { error: "An account with this email or phone already exists." };
    }

    console.error("Registration error:", error);
    return {
      error: "An error occurred during registration. Please try again.",
      fieldErrors: undefined,
    };
  }

  // Redirect must be outside the try block because it works by throwing an error
  redirect("/register/check-email");
}
