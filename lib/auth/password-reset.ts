import "server-only";
import { db } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email/sender";
import crypto from "crypto";
import bcrypt from "bcryptjs";

const TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const TOKEN_LENGTH = 32; // 32 random bytes = 256-bit entropy

/**
 * Generate a cryptographically secure random token (64 hex chars).
 * The raw token is only ever sent to the user by email — never stored.
 */
function generateToken(): string {
  return crypto.randomBytes(TOKEN_LENGTH).toString("hex");
}

/**
 * Hash a raw token for database storage.
 * The token is 256 bits of entropy, so a fast SHA-256 digest is
 * cryptographically sufficient (unlike low-entropy passwords, it cannot
 * be brute-forced). SHA-256 is deterministic, which allows the record to
 * be looked up directly by its hash via a unique index.
 */
function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Create a password reset token and email the reset link.
 * Always returns success for unknown emails to prevent user enumeration.
 */
export async function createPasswordResetToken(
  email: string
): Promise<{ success: boolean; error?: string }> {
  console.log(`[password-reset] Reset requested for email: ${email}`);

  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, fullName: true, email: true, accountStatus: true },
  });

  if (!user) {
    // Do not reveal whether the email is registered.
    console.log(`[password-reset] No user found for email (returning success to prevent enumeration)`);
    return { success: true };
  }

  if (user.accountStatus !== "ACTIVE") {
    // Also return success here — a non-ACTIVE account must not be resettable,
    // and revealing the failure would leak account status.
    console.log(`[password-reset] Account not ACTIVE (${user.accountStatus}) — skipping token creation`);
    return { success: true };
  }

  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_EXPIRY_MS);

  // Invalidate any previous unexpired tokens for this email
  await db.passwordResetToken.deleteMany({
    where: {
      email: user.email,
      expiresAt: { gt: now },
    },
  });

  // Store ONLY the hashed token — the raw token never touches the database
  const record = await db.passwordResetToken.create({
    data: {
      email: user.email,
      tokenHash,
      expiresAt,
    },
  });

  console.log(`[password-reset] Token record created: id=${record.id}, expiresAt=${expiresAt.toISOString()}`);

  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/forgot-password/reset/${rawToken}`;

  try {
    await sendPasswordResetEmail(user.email, {
      name: user.fullName,
      resetUrl,
    });
  } catch (emailError) {
    console.error("[password-reset] Email send failed:", emailError);
    // The request itself succeeded; the user can retry. Do not pretend the
    // email was sent — the sender logs the failure with a clear reason.
  }

  return { success: true };
}

/**
 * Validate a raw reset token and return the associated user.
 * A valid token is consumed (marked used) as part of verification.
 */
export async function verifyPasswordResetToken(token: string): Promise<{
  user?: { id: string; email: string; fullName: string };
  error?: string;
} | null> {
  if (!token || token.length !== TOKEN_LENGTH * 2 || !/^[0-9a-f]+$/.test(token)) {
    console.log("[password-reset] Malformed token rejected");
    return { error: "Invalid or expired reset link." };
  }

  const now = new Date();
  const tokenHash = hashToken(token);

  const tokenRecord = await db.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!tokenRecord) {
    console.log("[password-reset] Token not found in database");
    return { error: "Invalid or expired reset link." };
  }

  if (tokenRecord.usedAt) {
    console.log(`[password-reset] Token already used (id=${tokenRecord.id})`);
    return { error: "This reset link has already been used. Please request a new one." };
  }

  if (tokenRecord.expiresAt <= now) {
    // Lazily clean up expired tokens
    await db.passwordResetToken
      .delete({ where: { id: tokenRecord.id } })
      .catch(() => undefined);
    console.log(`[password-reset] Token expired (id=${tokenRecord.id})`);
    return { error: "This reset link has expired. Please request a new one." };
  }

  const user = await db.user.findUnique({
    where: { email: tokenRecord.email },
    select: { id: true, email: true, fullName: true, accountStatus: true },
  });

  if (!user || user.accountStatus !== "ACTIVE") {
    console.log(`[password-reset] User missing or not active for email: ${tokenRecord.email}`);
    return { error: "Invalid or expired reset link." };
  }

  // Consume the token (single use)
  await db.passwordResetToken.update({
    where: { id: tokenRecord.id },
    data: { usedAt: now },
  });

  return { user: { id: user.id, email: user.email, fullName: user.fullName } };
}

/**
 * Reset a user's password using a raw reset token.
 * Uses the same bcrypt hashing (cost 10) as the NextAuth Credentials login.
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

  if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 72) {
    return { success: false, error: "Password must be between 8 and 72 characters." };
  }

  // Same algorithm and cost factor as the login system (bcryptjs, 10 rounds)
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update the password and consume any remaining tokens for this email
  // in a single transaction so no token can ever be used twice.
  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedPassword },
    }),
    db.passwordResetToken.deleteMany({
      where: { email: user.email },
    }),
  ]);

  console.log(`[password-reset] Password reset completed for user: ${user.email}`);

  return { success: true };
}
