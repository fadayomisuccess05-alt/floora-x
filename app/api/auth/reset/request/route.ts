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
      return NextResponse.json(
        { error: "Please check the highlighted fields." },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    const result = await createPasswordResetToken(email);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    // Return success without revealing if user exists (security)
    // This prevents user enumeration attacks
    return NextResponse.json(
      { message: "If your email exists, you'll receive a reset link." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[reset-request] Error:", error);
    return NextResponse.json(
      { error: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}
