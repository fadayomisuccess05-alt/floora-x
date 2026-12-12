interface ResetEmailData {
  name: string;
  resetUrl: string;
}

interface SendEmailResult {
  success: boolean;
  data?: {
    id: string;
    from: string;
    to: string[];
    subject: string;
  };
  error?: string;
}

/**
 * Send password reset email using Resend API directly (no SDK dependency)
 */
export async function sendPasswordResetEmail(
  to: string,
  data: ResetEmailData
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[email] RESEND_API_KEY not configured");
    return {
      success: false,
      error: "Email service not configured. Contact support.",
    };
  }

  const { name, resetUrl } = data;
  const from = process.env.RESEND_FROM_EMAIL || "noreply@floora-x.com";
  const subject = "Reset your password - Floora-X";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: linear-gradient(135deg, #0f4c75 0%, #3282b8 50%, #bbe1fa 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      max-width: 600px;
      width: 100%;
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #0f4c75 0%, #3282b8 100%);
      padding: 40px 30px;
      text-align: center;
    }
    .logo {
      width: 60px;
      height: 60px;
      background: white;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
    }
    .logo-icon {
      width: 36px;
      height: 36px;
      background: #0f4c75;
      border-radius: 9px;
    }
    .logo-text {
      color: white;
      font-size: 24px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 18px;
      color: #0f4c75;
      font-weight: 600;
      margin-bottom: 16px;
    }
    .message {
      font-size: 15px;
      color: #4a5568;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border: 2px solid #90cdf4;
      border-radius: 14px;
      padding: 24px;
      margin: 24px 0;
    }
    .card-title {
      font-size: 14px;
      font-weight: 600;
      color: #0f4c75;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin: 0 0 12px 0;
    }
    .button-row {
      text-align: center;
      margin: 8px 0;
    }
    .reset-button {
      background: linear-gradient(135deg, #0f4c75 0%, #3282b8 100%);
      color: white !important;
      border: none !important;
      border-radius: 12px !important;
      padding: 14px 32px !important;
      font-size: 16px !important;
      font-weight: 600 !important;
      display: inline-block !important;
      cursor: pointer !important;
      text-decoration: none !important;
      box-shadow: 0 8px 20px rgba(15, 76, 117, 0.3);
      transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
      text-align: center !important;
      line-height: 1.5 !important;
    }
    .reset-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(15, 76, 117, 0.4);
      filter: brightness(1.1);
    }
    .reset-button:active {
      transform: translateY(0);
    }
    .expires {
      font-size: 13px;
      color: #718096;
      margin-top: 12px;
      text-align: center;
    }
    .footer {
      padding: 24px 30px;
      background: #f7fafc;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    .footer-text {
      font-size: 13px;
      color: #718096;
      margin: 0;
      line-height: 1.6;
    }
    .footer-link {
      color: #3282b8;
      text-decoration: none;
      font-weight: 500;
    }
    .footer-link:hover {
      text-decoration: underline;
    }
    @media (max-width: 600px) {
      .header { padding: 30px 20px; }
      .content { padding: 30px 20px; }
      .card { padding: 20px; }
      .card-title { font-size: 12px; }
      .reset-button { padding: 12px 24px !important; font-size: 14px !important; }
      .footer { padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">
        <div class="logo-icon" style="clip-path: polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%);"></div>
      </div>
      <h1 class="logo-text">Floora-X</h1>
    </div>
    <div class="content">
      <p class="greeting">Hi ${name},</p>
      <p class="message">Someone has requested to reset your password. If this was you, you can create a new password using the button below.</p>

      <div class="card">
        <div class="card-title">Reset Password</div>
        <div class="button-row">
          <a href="${resetUrl}" class="reset-button">Reset Your Password</a>
        </div>
        <div class="expires">This link expires in 15 minutes</div>
      </div>

      <p class="message">
        If you didn't request this password reset, you can safely ignore this email. Your password remains unchanged.
      </p>
    </div>
    <div class="footer">
      <p class="footer-text">
        This email was sent to <strong>${to}</strong><br>
        Questions? Contact <a href="mailto:levellinelimited@gmail.com" class="footer-link">LevelLine Limited</a>
      </p>
    </div>
  </div>
</body>
</html>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("[email] Resend error:", result);
      return {
        success: false,
        error: result.message || "Failed to send email. Please try again.",
      };
    }

    return {
      success: true,
      data: {
        id: result.id,
        from,
        to: [to],
        subject,
      },
    };
  } catch (error) {
    console.error("[email] Email send failed:", error);
    return {
      success: false,
      error: "Failed to send email. Please try again.",
    };
  }
}
