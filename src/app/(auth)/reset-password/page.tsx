import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/forms/password-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Choose new password — Renvyora" };

export default function ResetPasswordPage() {
  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <p className="eyebrow">New password</p>
        <h1 className="font-display text-[2.2rem] font-light leading-tight tracking-[-0.03em] text-forest-950">
          Choose a new
          <br />
          password
        </h1>
        <p className="text-[0.9rem] text-ink-500">
          Set a strong password. Every other session will be signed out once it changes.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-56 w-full" rounded="lg" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
