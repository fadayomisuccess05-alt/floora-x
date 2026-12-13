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
 * Validate token format (pure function, no DB access).
 */
function isValidTokenFormat(token: unknown): token is string {
  return (
    typeof token === "string" &&
    token.length === TOKEN_LENGTH * 2 &&
    /^[0-9a-f]+$/.test(token)
  );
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
 * Validate a raw reset token WITHOUT consuming it.
 *
 * This is safe to call on page load (GET request) — it does NOT mark the
 * token as used, so page refreshes, browser prefetch, email-scanning bots,
 * and multiple validation calls never invalidate a legitimate user's link.
 *
 * The token is only consumed atomically in `resetPasswordWithToken()`
 * when the user actually submits a new password.
 */
export async function validatePasswordResetToken(token: string): Promise<{
  user?: { id: string; email: string; fullName: string };
  error?: string;
} | null> {
  if (!isValidTokenFormat(token)) {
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

  // NOTE: We deliberately do NOT mark the token as used here.
  // Consumption happens atomically in resetPasswordWithToken().
  return { user: { id: user.id, email: user.email, fullName: user.fullName } };
}

/**
 * Reset a user's password using a raw reset token.
 *
 * This function:
 * 1. Validates the token (without consuming it yet)
 * 2. Hashes the new password with bcrypt(10) — same as NextAuth login
 * 3. Atomically in a transaction:
 *    a. Updates the user's password
 *    b. Marks the token as used (usedAt = now)
 *    c. Deletes all other tokens for this email
 *
 * The transaction ensures the token can never be used twice, even under
 * concurrent requests — either the whole operation succeeds or nothing
 * changes, and a second submission will find the token already used.
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 72) {
    return { success: false, error: "Password must be between 8 and 72 characters." };
  }

  // Validate token first (does not consume it)
  const validation = await validatePasswordResetToken(token);

  if (!validation) {
    return { success: false, error: "Invalid or expired reset link." };
  }

  if (validation.error) {
    return { success: false, error: validation.error };
  }

  const user = validation.user!;
  const tokenHash = hashToken(token);
  const now = new Date();

  // Same algorithm and cost factor as the login system (bcryptjs, 10 rounds)
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  try {
    await db.$transaction(async (tx) => {
      // Re-check token state inside the transaction to prevent race conditions.
      // updateMany with usedAt: null ensures only ONE submission can succeed —
      // the second concurrent request will match 0 rows and throw.
      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          tokenHash,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (consumed.count === 0) {
        throw new Error("TOKEN_ALREADY_USED_OR_EXPIRED");
      }

      // Update the user's password
      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash: hashedPassword },
      });

      // Delete any other tokens for this email (cleanup)
      await tx.passwordResetToken.deleteMany({
        where: {
          email: user.email,
          tokenHash: { not: tokenHash },
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "TOKEN_ALREADY_USED_OR_EXPIRED"
    ) {
      console.log(`[password-reset] Token ${token.substring(0, 8)}... was already used or expired during submission`);
      return {
        success: false,
        error: "This reset link has already been used. Please request a new one.",
      };
    }
    console.error("[password-reset] Transaction failed:", error);
    return {
      success: false,
      error: "An error occurred while resetting your password. Please try again.",
    };
  }

  console.log(`[password-reset] Password reset completed for user: ${user.email}`);

  return { success: true };
}
