import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/config/env";
import type { EmailMessage } from "./index";

let transport: Transporter | null = null;

/**
 * Zoho Mail SMTP delivery. Implicit TLS on port 465; credentials come only from
 * the environment. The transport is created lazily and once per process.
 * Failures throw to the caller, which logs them without secrets and keeps the
 * external response generic.
 */
function getTransport() {
  if (!env.ZOHO_SMTP_USER || !env.ZOHO_SMTP_PASS) {
    throw new Error(
      "ZOHO_SMTP_USER and ZOHO_SMTP_PASS are required for the zoho email provider.",
    );
  }
  if (!transport) {
    transport = nodemailer.createTransport({
      host: env.ZOHO_SMTP_HOST,
      port: env.ZOHO_SMTP_PORT,
      secure: true,
      auth: {
        user: env.ZOHO_SMTP_USER,
        pass: env.ZOHO_SMTP_PASS,
      },
    });
  }
  return transport;
}

export async function sendWithZoho(message: EmailMessage): Promise<void> {
  await getTransport().sendMail({
    from: env.ZOHO_SMTP_FROM ?? env.EMAIL_FROM,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}
