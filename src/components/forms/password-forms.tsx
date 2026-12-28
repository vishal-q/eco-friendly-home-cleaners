"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, MailQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

type Errors = Record<string, string>;

function firstError(body: unknown): { message: string; fields: Errors } {
  const error = (body as { error?: { message?: string; fields?: Errors } })?.error;
  return {
    message: error?.message ?? "Something went wrong. Try again.",
    fields: error?.fields ?? {},
  };
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/v1/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: String(data.get("email") ?? "") }),
    });

    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      const parsed = firstError(body);
      setErrors(parsed.fields);
      setMessage(parsed.message);
      return;
    }

    setSent(true);
    setMessage(
      (body as { data?: { message?: string } })?.data?.message ??
        "If an account exists for that email, a reset link has been sent.",
    );
    // Leave the page address intact so a retry needs no navigation.
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? (
        <Alert tone={sent ? "success" : "danger"} title={sent ? "Check your email" : "Request not sent"}>
          {message}
        </Alert>
      ) : null}

      <Input
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={pending}
        loadingText="Sending link"
        leftIcon={<MailQuestion className="size-4" aria-hidden="true" />}
      >
        Send reset link
      </Button>

      <p className="text-center text-sm text-ink-600">
        <Link href="/sign-in" className="link-underline font-medium text-forest-800">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="space-y-4">
        <Alert tone="danger" title="Link not valid">
          This password reset link is invalid or has expired. Request a new one.
        </Alert>
        <p className="text-center text-sm text-ink-600">
          <Link href="/forgot-password" className="link-underline font-medium text-forest-800">
            Request a new link
          </Link>
        </p>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirmPassword") ?? "");

    if (password !== confirm) {
      setPending(false);
      setErrors({ confirmPassword: "The two passwords do not match." });
      setMessage("The two passwords do not match.");
      return;
    }

    const response = await fetch("/api/v1/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      const parsed = firstError(body);
      setErrors(parsed.fields);
      setMessage(parsed.message);
      return;
    }

    setDone(true);
    setMessage(
      (body as { data?: { message?: string } })?.data?.message ??
        "Your password has been updated.",
    );
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? (
        <Alert tone={done ? "success" : "danger"} title={done ? "Password updated" : "Reset not completed"}>
          {message}
        </Alert>
      ) : null}

      <Input
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 12 characters, with a letter and a number."
        error={errors.password}
      />
      <Input
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={errors.confirmPassword}
      />

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={pending}
        loadingText="Updating password"
        leftIcon={<KeyRound className="size-4" aria-hidden="true" />}
      >
        Set new password
      </Button>

      {done ? (
        <p className="text-center text-sm text-ink-600">
          <Link href="/sign-in" className="link-underline font-medium text-forest-800">
            Sign in with your new password
          </Link>
        </p>
      ) : null}
    </form>
  );
}
