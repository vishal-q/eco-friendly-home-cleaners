import { env } from "@/lib/config/env";
import { sendWithConsole } from "./console";
import { sendWithResend } from "./resend";
import { sendWithZoho } from "./zoho";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

/**
 * Sends one transactional email through the configured provider. "console"
 * keeps development and tests offline; "resend" and "zoho" are the delivery
 * paths.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  if (env.EMAIL_PROVIDER === "zoho") {
    await sendWithZoho(message);
    return;
  }
  if (env.EMAIL_PROVIDER === "resend") {
    await sendWithResend(message);
    return;
  }
  sendWithConsole(message);
}
