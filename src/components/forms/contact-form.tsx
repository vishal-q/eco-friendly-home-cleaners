"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Checkbox } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

type Errors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const consent = data.get("consent");

    const next: Errors = {};
    if (name.length < 2) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      next.email = "Enter a valid email address.";
    if (message.length < 20)
      next.message = "Add a little more detail (at least 20 characters).";
    if (!consent) next.consent = "Please accept the privacy notice to continue.";

    setErrors(next);
    if (Object.keys(next).length > 0) {
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

      <Select label="What is this about?" name="topic" defaultValue="order">
        <option value="order">An order or delivery</option>
        <option value="product">A product question</option>
        <option value="safety">A safety concern</option>
        <option value="account">My account</option>
        <option value="other">Something else</option>
      </Select>

      <Textarea
        label="Message"
        name="message"
        hint="Do not include card details or passwords."
        error={errors.message}
        required
      />

      <Checkbox
        name="consent"
        label="I have read the privacy notice and agree to be contacted about this message."
        error={errors.consent}
      />

      <Button type="submit" leftIcon={<Send className="size-4" aria-hidden="true" />}>
        Send message
      </Button>

      {submitted ? (
        <Alert tone="warning" title="Not sent — the support API is not built yet">
          This form validates your input on the device, but there is no endpoint
          to receive it in this build, so nothing was transmitted or stored. The
          support and ticket system is added in a later phase.
        </Alert>
      ) : null}
    </form>
  );
}
