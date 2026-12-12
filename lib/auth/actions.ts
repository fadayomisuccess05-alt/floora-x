"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createPasswordResetToken, resetPasswordWithToken } from "./password-reset";
import { auth } from "@/app/api/auth/[...nextauth]/route";

type FormState = { error?: string; success?: boolean; fieldErrors?: Record<string, string[] | undefined> } | undefined;

const passwordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be less than 72 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
});

export async function resetPassword(prev: FormState, formData: FormData) {
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errorMap = z.flattenError(parsed.error).fieldErrors;
    return {
      error: "Please check the password fields.",
      fieldErrors: errorMap,
    };
  }

  const { password, confirmPassword } = parsed.data;

  // Check passwords match
  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", fieldErrors: { confirmPassword: ["Passwords do not match"] } };
  }

  const token = formData.get("token") as string;
  if (!token) {
    return { error: "Missing reset token." };
  }

  const result = await resetPasswordWithToken(token, password);

  if (!result.success) {
    return { error: result.error };
  }

  // Redirect to login with success message
  redirect("/login?message=password-reset");
}

export async function requestPasswordReset(prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return { error: "Please enter your email." };
  }

  const schema = z.string().trim().toLowerCase().email("Enter a valid email");
  const parsed = schema.safeParse(email);

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const result = await createPasswordResetToken(parsed.data);

  if (!result.success) {
    return { error: result.error };
  }

  return { success: true };
}

export async function logout() {
  const session = await auth();
  if (session) {
    await (session as any).signOut();
  }
  redirect("/");
}
