import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/forms/auth-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Sign in — Renvyora" };

export default function SignInPage() {
  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <p className="eyebrow">Welcome back</p>
        <h1 className="font-display text-[2.2rem] font-light leading-tight tracking-[-0.03em] text-forest-950">
          Sign in to
          <br />
          your account
        </h1>
        <p className="text-[0.9rem] text-ink-500">
          Orders, refill plans and support — all in one place.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" rounded="lg" />}>
        <SignInForm />
      </Suspense>
    </div>
  );
}
