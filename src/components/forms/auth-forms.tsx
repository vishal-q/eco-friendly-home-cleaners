"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LogIn, UserPlus } from "lucide-react";
import { Alert } from "@/components/ui/alert";

type Errors = Record<string, string>;

function firstError(body: unknown): { message: string; fields: Errors } {
  const error = (body as { error?: { message?: string; fields?: Errors } })?.error;
  return {
    message: error?.message ?? "Something went wrong. Try again.",
    fields: error?.fields ?? {},
  };
}

function homeFor(roles: string[]): string {
  if (roles.includes("ADMIN")) return "/admin";
  if (roles.includes("SUPPORT_AGENT")) return "/support-desk";
  if (roles.includes("PRODUCT_CONTENT_MANAGER")) return "/content-studio";
  if (roles.includes("EDITOR")) return "/admin/cms";
  if (roles.includes("QA_REGULATORY")) return "/qa";
  return "/account";
}

/** Premium floating-label input */
function PremiumInput({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  error,
  hint,
  value,
  onChange,
  showToggle,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  value?: string;
  onChange?: (v: string) => void;
  showToggle?: boolean;
}) {
  const [show, setShow] = useState(false);
  const inputType = showToggle ? (show ? "text" : "password") : type;

  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-[0.78rem] font-semibold text-ink-700 tracking-[0.01em]">
        {label}
        {required ? <span className="ml-0.5 text-forest-500" aria-hidden="true">*</span> : null}
      </label>
      <div className={`relative ${error ? "ring-2 ring-danger-500/20 rounded-[0.875rem]" : ""}`}>
        <input
          id={name}
          name={name}
          type={inputType}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className={`input-premium ${error ? "border-danger-500 focus:border-danger-500 focus:shadow-[0_0_0_3px_rgba(160,42,42,0.12)]" : ""}`}
        />
        {showToggle ? (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 transition-colors"
          >
            {show
              ? <EyeOff className="size-4" aria-hidden="true" />
              : <Eye className="size-4" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${name}-hint`} className="text-[0.75rem] text-ink-400">{hint}</p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-[0.75rem] font-medium text-danger-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Premium submit button */
function SubmitBtn({
  pending,
  pendingText,
  children,
}: {
  pending: boolean;
  pendingText: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary-shimmer relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-forest-900 text-[0.93rem] font-semibold text-sand-50 shadow-[var(--shadow-soft)] transition-all hover:bg-forest-800 hover:shadow-[var(--shadow-lift)] active:scale-[.98] disabled:opacity-60"
    >
      {pending ? (
        <>
          <span className="size-4 animate-spin rounded-full border-2 border-sand-50/30 border-t-sand-50" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      }),
    });

    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      const parsed = firstError(body);
      setErrors(parsed.fields);
      setMessage(response.status === 401 ? "Email or password is not correct." : parsed.message);
      return;
    }

    const roles = (body as { data?: { roles?: string[] } })?.data?.roles ?? [];
    router.push(next && next.startsWith("/") ? next : homeFor(roles));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? (
        <Alert tone="danger" title="Sign-in failed">{message}</Alert>
      ) : null}

      <PremiumInput
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />

      <div className="space-y-1.5">
        <PremiumInput
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          error={errors.password}
          showToggle
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-[0.78rem] font-medium text-forest-700 hover:text-forest-900 transition-colors hover:underline underline-offset-4">
            Forgot password?
          </Link>
        </div>
      </div>

      <div className="pt-1">
        <SubmitBtn pending={pending} pendingText="Signing in…">
          <LogIn className="size-4" aria-hidden="true" />
          Sign in
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </SubmitBtn>
      </div>

      <p className="text-center text-[0.82rem] text-ink-500">
        New here?{" "}
        <Link href="/sign-up" className="font-semibold text-forest-800 hover:underline underline-offset-4 transition-colors">
          Create a free account →
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const response = await fetch("/api/v1/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
        acceptPrivacy: data.get("acceptPrivacy") === "on",
      }),
    });

    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      const parsed = firstError(body);
      setErrors(parsed.fields);
      setMessage(
        response.status === 409
          ? "An account with this email already exists. Sign in instead."
          : parsed.message,
      );
      return;
    }

    const login = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      }),
    });

    router.push(login.ok ? "/account" : "/sign-in");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? (
        <Alert tone="danger" title="Account not created">{message}</Alert>
      ) : null}

      <PremiumInput label="Full name" name="name" autoComplete="name" required error={errors.name} />
      <PremiumInput label="Email address" name="email" type="email" autoComplete="email" required error={errors.email} />
      <PremiumInput
        label="Password"
        name="password"
        autoComplete="new-password"
        required
        hint="At least 12 characters, with a letter and a number."
        error={errors.password}
        showToggle
      />

      {/* Custom premium checkbox */}
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-sand-200 bg-white/70 p-3.5 hover:border-forest-300 transition-colors">
        <div className="relative mt-0.5">
          <input
            type="checkbox"
            name="acceptPrivacy"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="sr-only"
            aria-describedby={errors.acceptPrivacy ? "privacy-error" : undefined}
          />
          <div className={`flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all ${accepted ? "border-forest-700 bg-forest-900" : "border-sand-300 bg-white"}`}>
            {accepted ? (
              <svg className="size-3 text-sand-50" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </div>
        </div>
        <span className="text-[0.82rem] leading-relaxed text-ink-600">
          I accept the{" "}
          <Link href="/legal/privacy" className="font-medium text-forest-800 underline underline-offset-3">privacy notice</Link>
          {" "}and{" "}
          <Link href="/legal/terms" className="font-medium text-forest-800 underline underline-offset-3">terms of sale</Link>.
        </span>
      </label>
      {errors.acceptPrivacy ? (
        <p id="privacy-error" role="alert" className="text-[0.75rem] font-medium text-danger-600">{errors.acceptPrivacy}</p>
      ) : null}

      <div className="pt-1">
        <SubmitBtn pending={pending} pendingText="Creating account…">
          <UserPlus className="size-4" aria-hidden="true" />
          Create account
          <ArrowRight className="size-4" aria-hidden="true" />
        </SubmitBtn>
      </div>

      <p className="text-center text-[0.82rem] text-ink-500">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-forest-800 hover:underline underline-offset-4">
          Sign in →
        </Link>
      </p>
    </form>
  );
}
