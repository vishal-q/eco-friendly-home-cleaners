import { env } from "@/lib/config/env";
import type { EmailMessage } from "./index";

/**
 * Resend delivery over its HTTPS API. No SDK dependency is needed: one fetch
 * call with the server-side API key. Failures throw so callers can log them;
 * callers keep their generic external responses.
 */
export async function sendWithResend(message: EmailMessage): Promise<void> {
  if (!env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured for the resend email provider.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend request failed with status ${response.status}.`);
  }
}
