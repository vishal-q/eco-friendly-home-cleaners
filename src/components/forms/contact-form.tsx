"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Checkbox } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

type Errors = Partial<
  Record<"name" | "email" | "phone" | "subject" | "message" | "consent", string>
>;

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      subject: String(data.get("subject") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      consent: Boolean(data.get("consent")),
      website: String(data.get("website") ?? ""),
    };

    const next: Errors = {};
    if (payload.name.length < 2) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email))
      next.email = "Enter a valid email address.";
    if (payload.subject.length < 3) next.subject = "Enter a subject.";
    if (payload.message.length < 20)
      next.message = "Add a little more detail (at least 20 characters).";
    if (!payload.consent) next.consent = "Please accept the privacy notice to continue.";

    setErrors(next);
    setFailure(null);
    if (Object.keys(next).length > 0) {
      setSubmitted(false);
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setErrors(body?.error?.fields ?? {});
        setFailure(body?.error?.message ?? "Your message was not sent. Try again.");
        setSubmitted(false);
        return;
      }
      setSubmitted(true);
      formElement.reset();
    } catch {
      setFailure("Your message was not sent. Check your connection and try again.");
      setSubmitted(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Your name"
          name="name"
          autoComplete="name"
          error={errors.name}
          required
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          hint="Optional"
          error={errors.phone}
        />
        <Input
          label="Subject"
          name="subject"
          error={errors.subject}
          required
        />
      </div>

      <Textarea
        label="Message"
        name="message"
        hint="Do not include card details or passwords."
        error={errors.message}
        required
      />

      <Checkbox
        name="consent"
        label="I have read the privacy policy and agree to be contacted about this message."
        error={errors.consent}
      />

      <Button type="submit" loading={sending} loadingText="Sending" leftIcon={<Send className="size-4" aria-hidden="true" />}>
        Send message
      </Button>

      {failure ? (
        <Alert tone="danger" title="Message not sent">
          {failure}
        </Alert>
      ) : null}
      {submitted ? (
        <Alert tone="success" title="Message sent">
          Thank you. Your message has been received and our team will reply to the
          email address you gave.
        </Alert>
      ) : null}
    </form>
  );
}
