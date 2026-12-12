import "server-only";
import { db } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email/sender";
import crypto from "crypto";

const ONE_HOUR_MS = 60 * 60 * 1000;
const TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const TOKEN_LENGTH = 32;

/**
 * Generate a secure random token
 */
function generateToken(): string {
  return crypto.randomBytes(TOKEN_LENGTH).toString("hex");
}

/**
 * Create a password reset token
 */
export async function createPasswordResetToken(email: string): Promise<{ success: boolean; error?: string }> {
  // Check if user exists
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, fullName: true, email: true, accountStatus: true },
  });

  if (!user) {
    // Secretly return success even if user doesn't exist to prevent user enumeration
    return { success: true };
  }

  // Check if user account is active
  if (user.accountStatus !== "ACTIVE") {
    return { success: false, error: "Your account is not active." };
  }

  // Generate new token and clean up old ones for this email
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_EXPIRY_MS);

  // Delete any existing unexpired tokens for this email
  await db.passwordResetToken.deleteMany({
    where: {
      email: user.email,
      expiresAt: { gt: now },
    },
  });

  // Create new token
  await db.passwordResetToken.create({
    data: {
      email: user.email,
      token,
      expiresAt,
    },
  });

  // Send reset email via email server
  try {
    await sendPasswordResetEmail(user.email, {
      name: user.fullName,
      resetUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/forgot-password/reset/${token}`,
    });
  } catch (emailError) {
    console.error("[password-reset] Email send failed:", emailError);
    // Don't fail the entire reset request if email fails - user can try again
  }

  return { success: true };
}

/**
 * Validate and return the user for a password reset token
 */
export async function verifyPasswordResetToken(token: string): Promise<{
  user?: { id: string; email: string; fullName: string };
  error?: string;
} | null> {
  const now = new Date();
  const tokenRecord = await db.passwordResetToken.findUnique({
    where: { token },
  });

  if (!tokenRecord) {
    return { error: "Invalid reset link." };
  }

  // Check if token is expired
  if (tokenRecord.expiresAt <= now) {
    // Clean up expired tokens
    await db.passwordResetToken.delete({ where: { id: tokenRecord.id } });
    return { error: "This reset link has expired. Please request a new one." };
  }

  // Check if token is already used
  if (tokenRecord.usedAt) {
    return { error: "This reset link has already been used." };
  }

  // Find user
  const user = await db.user.findUnique({
    where: { email: tokenRecord.email },
    select: { id: true, email: true, fullName: true },
  });

  if (!user) {
    return { error: "User not found." };
  }

  // Mark token as used
  await db.passwordResetToken.update({
    where: { id: tokenRecord.id },
    data: { usedAt: new Date() },
  });

  return { user };
}

/**
 * Update user password using hash from token
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const result = await verifyPasswordResetToken(token);

  if (!result) {
    return { success: false, error: "Invalid or expired reset link." };
  }

  if (result.error) {
    return { success: false, error: result.error };
  }

  const user = result.user!;

  // Hash new password
  const bcrypt = (await import("bcryptjs")).default;
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: hashedPassword },
  });

  return { success: true };
}
