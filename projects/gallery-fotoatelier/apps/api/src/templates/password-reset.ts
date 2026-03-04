interface PasswordResetEmailParams {
  userName: string;
  resetUrl: string;
  expiresIn: string;
}

interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export function passwordResetEmail({ userName, resetUrl, expiresIn }: PasswordResetEmailParams): EmailContent {
  const subject = 'Reset Your Password — Gallery Fotoatelier';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width: 600px; width: 100%;">

          <!-- Header -->
          <tr>
            <td style="background-color: #000000; padding: 32px 40px; text-align: center; border-radius: 16px 16px 0 0;">
              <h1 style="margin: 0; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 24px; font-weight: 800; letter-spacing: 6px; color: #ffffff; text-transform: uppercase;">
                FOTOATELIER.
              </h1>
              <p style="margin: 6px 0 0; font-size: 9px; font-weight: 600; letter-spacing: 3px; color: rgba(255,255,255,0.3); text-transform: uppercase;">
                Gallery Fotoatelier, Tbilisi
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background-color: #ffffff; padding: 48px 40px;">

              <!-- Lock Icon -->
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-block; width: 64px; height: 64px; background-color: #f9f9f9; border-radius: 50%; line-height: 64px; font-size: 28px;">
                  &#128274;
                </div>
              </div>

              <!-- Greeting -->
              <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 700; color: #000000; text-align: center;">
                Reset Your Password
              </h2>

              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #555555; text-align: center;">
                Hi ${userName}, we received a request to reset the password for your Gallery Fotoatelier account. Click the button below to choose a new password.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 32px 0;">
                <a href="${resetUrl}" style="display: inline-block; padding: 16px 48px; background-color: #000000; color: #ffffff; font-size: 11px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; text-decoration: none; border-radius: 12px;">
                  Reset Password
                </a>
              </div>

              <!-- Expiry Notice -->
              <div style="background-color: #f9f9f9; border-radius: 12px; padding: 16px 20px; margin: 28px 0; text-align: center;">
                <p style="margin: 0; font-size: 12px; color: #888888;">
                  This link will expire in <strong style="color: #000000;">${expiresIn}</strong>.
                </p>
              </div>

              <!-- Security Tips -->
              <div style="border-top: 1px solid #f0f0f0; padding-top: 24px; margin-top: 28px;">
                <p style="margin: 0 0 12px; font-size: 11px; font-weight: 700; letter-spacing: 2px; color: #bbbbbb; text-transform: uppercase;">
                  Security Tips
                </p>
                <ul style="margin: 0; padding: 0 0 0 18px; font-size: 13px; line-height: 1.8; color: #777777;">
                  <li>Use a strong, unique password</li>
                  <li>Never share your password with anyone</li>
                  <li>Enable two-factor authentication when available</li>
                </ul>
              </div>

              <!-- Warning -->
              <div style="margin-top: 28px; padding: 16px 20px; background-color: #fffbeb; border-radius: 12px; border-left: 3px solid #f59e0b;">
                <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
                  <strong>Didn't request this?</strong> If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                </p>
              </div>

              <!-- Fallback Link -->
              <div style="margin-top: 28px; text-align: center;">
                <p style="margin: 0; font-size: 11px; color: #bbbbbb; line-height: 1.6;">
                  If the button doesn't work, copy and paste this link into your browser:
                </p>
                <p style="margin: 6px 0 0; font-size: 11px; word-break: break-all;">
                  <a href="${resetUrl}" style="color: #555555;">${resetUrl}</a>
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #fafafa; padding: 24px 40px; text-align: center; border-radius: 0 0 16px 16px; border-top: 1px solid #f0f0f0;">
              <p style="margin: 0; font-size: 10px; font-weight: 600; letter-spacing: 2px; color: #cccccc; text-transform: uppercase;">
                Gallery Fotoatelier &mdash; Tbilisi, Georgia
              </p>
              <p style="margin: 8px 0 0; font-size: 10px; color: #dddddd;">
                &copy; ${new Date().getFullYear()} All rights reserved
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = `Reset Your Password — Gallery Fotoatelier

Hi ${userName},

We received a request to reset the password for your Gallery Fotoatelier account.

Click the link below to choose a new password:
${resetUrl}

This link will expire in ${expiresIn}.

If you didn't request this, you can safely ignore this email.

— Gallery Fotoatelier, Tbilisi`;

  return { subject, html, text };
}
