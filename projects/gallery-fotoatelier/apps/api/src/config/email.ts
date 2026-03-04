import { Resend } from 'resend';

let resendClient: Resend | null = null;

function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

const DEFAULT_FROM = process.env.EMAIL_FROM || 'Gallery Fotoatelier <onboarding@resend.dev>';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailParams): Promise<boolean> {
  const client = getResendClient();
  const maxRetries = 2;
  let delay = 2000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const { error } = await client.emails.send({
        from: DEFAULT_FROM,
        to,
        subject,
        html,
        text,
      });

      if (error) {
        console.error(`[Email] Attempt ${attempt} failed:`, error);
        if (attempt === maxRetries) return false;
      } else {
        console.log(`[Email] Sent to ${to}: ${subject}`);
        return true;
      }
    } catch (err) {
      console.error(`[Email] Attempt ${attempt} error:`, err);
      if (attempt === maxRetries) return false;
    }

    await new Promise((resolve) => setTimeout(resolve, delay));
    delay = Math.round(delay * 1.5);
  }

  return false;
}
