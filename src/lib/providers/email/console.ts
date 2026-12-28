import type { EmailMessage } from "./index";

/**
 * Development and test provider. Prints the message to the server console so
 * flows can be verified offline; nothing leaves the machine.
 */
export function sendWithConsole(message: EmailMessage): void {
  console.log(
    `[email:console] To: ${message.to} | Subject: ${message.subject}\n${message.text}`,
  );
}
