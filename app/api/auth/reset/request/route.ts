import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPasswordResetToken } from "@/lib/auth/password-reset";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      console.warn("[reset-request] Validation failed:", parsed.error.flatten());
      return NextResponse.json(
        { error: "Please check the highlighted fields." },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    console.log(`[reset-request] Processing reset request for email: ${email}`);

    const result = await createPasswordResetToken(email);

    if (!result.success) {
      console.warn(`[reset-request] Token creation failed for ${email}:`, result.error);
      return NextResponse.json(
        { error: result.error || "Failed to create reset token." },
        { status: 400 }
      );
    }

    // Return success without revealing if user exists (security)
    // This prevents user enumeration attacks
    console.log(`[reset-request] Reset request processed successfully for ${email}`);
    return NextResponse.json(
      { message: "If your email exists, you'll receive a reset link." },
      { status: 200 }
    );
  } catch (error) {
    // Log full error details server-side but return generic message to user
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[reset-request] Unexpected error:", errorMessage, error);
    return NextResponse.json(
      { error: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}
