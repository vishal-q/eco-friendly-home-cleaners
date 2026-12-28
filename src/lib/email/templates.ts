/**
 * Transactional email copy. Links carry the raw token; nothing here is logged.
 */

const FROM_NAME = "Renvyora";

export function passwordResetEmail(name: string, resetUrl: string) {
  const subject = `Reset your ${FROM_NAME} password`;
  const text = [
    `Hi ${name},`,
    "",
    "We received a request to reset the password for your account.",
    "Open the link below to choose a new one. The link expires in 60 minutes and can be used only once.",
    "",
    resetUrl,
    "",
    "If you did not request this, you can ignore this email. Your current password keeps working.",
    `— The ${FROM_NAME} team`,
  ].join("\n");

  const html = `<p>Hi ${name},</p>
<p>We received a request to reset the password for your account. Open the link below to choose a new one. The link expires in 60 minutes and can be used only once.</p>
<p><a href="${resetUrl}">Choose a new password</a></p>
<p>If you did not request this, you can ignore this email. Your current password keeps working.</p>
<p>— The ${FROM_NAME} team</p>`;

  return { subject, text, html };
}
