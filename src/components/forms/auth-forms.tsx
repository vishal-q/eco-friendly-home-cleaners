"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Checkbox } from "@/components/ui/input";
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
      setMessage(
        response.status === 401
          ? "Email or password is not correct."
          : parsed.message,
      );
      return;
    }

    const roles = (body as { data?: { roles?: string[] } })?.data?.roles ?? [];
    router.push(next && next.startsWith("/") ? next : homeFor(roles));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message ? (
        <Alert tone="danger" title="Sign-in failed">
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
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="link-underline text-sm font-medium text-forest-800"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={pending}
        loadingText="Signing in"
        leftIcon={<LogIn className="size-4" aria-hidden="true" />}
      >
        Sign in
      </Button>

      <p className="text-center text-sm text-ink-600">
        New here?{" "}
        <Link href="/sign-up" className="link-underline font-medium text-forest-800">
          Create an account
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

    // Sign in straight away, then land on the customer area.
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
        <Alert tone="danger" title="Account not created">
          {message}
        </Alert>
      ) : null}

      <Input
        label="Full name"
        name="name"
        autoComplete="name"
        required
        error={errors.name}
      />
      <Input
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 12 characters, with a letter and a number."
        error={errors.password}
      />
      <Checkbox
        name="acceptPrivacy"
        label="I accept the privacy notice and the terms of sale."
        error={errors.acceptPrivacy}
      />

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={pending}
        loadingText="Creating account"
        leftIcon={<UserPlus className="size-4" aria-hidden="true" />}
      >
        Create account
      </Button>

      <p className="text-center text-sm text-ink-600">
        Already have an account?{" "}
        <Link href="/sign-in" className="link-underline font-medium text-forest-800">
          Sign in
        </Link>
      </p>
    </form>
  );
}
