"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { Alert } from "@/components/ui/alert";

type Errors = Record<string, string>;

function firstError(body: unknown): { message: string; fields: Errors } {
  const error = (body as { error?: { message?: string; fields?: Errors } })?.error;
  return { message: error?.message ?? "Something went wrong. Try again.", fields: error?.fields ?? {} };
}

function PremiumInput({
  label, name, type = "text", autoComplete, required, error, hint, showToggle,
}: {
  label: string; name: string; type?: string; autoComplete?: string;
  required?: boolean; error?: string; hint?: string; showToggle?: boolean;
}) {
  const [show, setShow] = useState(false);
  const inputType = showToggle ? (show ? "text" : "password") : type;
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-[0.78rem] font-semibold text-ink-700">
        {label}{required ? <span className="ml-0.5 text-forest-500" aria-hidden="true">*</span> : null}
      </label>
      <div className="relative">
        <input
          id={name} name={name} type={inputType}
          autoComplete={autoComplete} required={required}
          aria-invalid={error ? true : undefined}
          className={`input-premium ${error ? "border-danger-500" : ""}`}
        />
        {showToggle ? (
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide" : "Show"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700">
            {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {hint && !error ? <p className="text-[0.75rem] text-ink-400">{hint}</p> : null}
      {error ? <p role="alert" className="text-[0.75rem] font-medium text-danger-600">{error}</p> : null}
    </div>
  );
}

function SubmitBtn({ pending, pendingText, children }: { pending: boolean; pendingText: string; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending}
      className="btn-primary-shimmer flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-forest-900 text-[0.93rem] font-semibold text-sand-50 shadow-[var(--shadow-soft)] transition-all hover:bg-forest-800 disabled:opacity-60">
      {pending ? (
        <><span className="size-4 animate-spin rounded-full border-2 border-sand-50/30 border-t-sand-50" />{pendingText}</>
      ) : children}
    </button>
  );
}

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({}); setMessage(null);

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
      setErrors(parsed.fields); setMessage(parsed.message);
      return;
    }

    setSent(true);
    setMessage((body as { data?: { message?: string } })?.data?.message ?? "If an account exists, a reset link has been sent.");
  }

  if (sent) {
    return (
      <div className="space-y-5">
        {/* Success state */}
        <div className="rounded-3xl border border-success-700/20 bg-success-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success-700">
            <Mail className="size-5 text-white" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl text-success-700">Check your inbox</h2>
          <p className="mt-2 text-sm text-success-700/80">{message}</p>
        </div>
        <p className="text-center text-[0.82rem] text-ink-500">
          <Link href="/sign-in" className="font-semibold text-forest-800 hover:underline underline-offset-4">
            ← Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? <Alert tone="danger" title="Request not sent">{message}</Alert> : null}
      <PremiumInput label="Email address" name="email" type="email" autoComplete="email" required error={errors.email} />
      <div className="pt-1">
        <SubmitBtn pending={pending} pendingText="Sending link…">
          <Mail className="size-4" aria-hidden="true" />
          Send reset link
          <ArrowRight className="size-4" aria-hidden="true" />
        </SubmitBtn>
      </div>
      <p className="text-center text-[0.82rem] text-ink-500">
        <Link href="/sign-in" className="font-semibold text-forest-800 hover:underline underline-offset-4">
          ← Back to sign in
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
          This password reset link is invalid or has expired.
        </Alert>
        <Link href="/forgot-password" className="flex h-12 items-center justify-center rounded-2xl border border-forest-800/20 text-sm font-semibold text-forest-900 hover:bg-forest-50 transition-colors">
          Request a new link →
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({}); setMessage(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirmPassword") ?? "");

    if (password !== confirm) {
      setPending(false);
      setErrors({ confirmPassword: "The two passwords do not match." });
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
      setErrors(parsed.fields); setMessage(parsed.message);
      return;
    }

    setDone(true);
    form.reset();
  }

  if (done) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-success-700/20 bg-success-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success-700">
            <KeyRound className="size-5 text-white" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl text-success-700">Password updated</h2>
          <p className="mt-2 text-sm text-success-700/80">Your password has been changed. All other sessions have been signed out.</p>
        </div>
        <Link href="/sign-in" className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-forest-900 text-sm font-semibold text-sand-50 hover:bg-forest-800 transition-colors">
          Sign in with new password <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? <Alert tone="danger" title="Reset not completed">{message}</Alert> : null}
      <PremiumInput label="New password" name="password" autoComplete="new-password" required
        hint="At least 12 characters, with a letter and a number." error={errors.password} showToggle />
      <PremiumInput label="Confirm new password" name="confirmPassword" autoComplete="new-password"
        required error={errors.confirmPassword} showToggle />
      <div className="pt-1">
        <SubmitBtn pending={pending} pendingText="Updating…">
          <KeyRound className="size-4" aria-hidden="true" />
          Set new password
          <ArrowRight className="size-4" aria-hidden="true" />
        </SubmitBtn>
      </div>
    </form>
  );
}
