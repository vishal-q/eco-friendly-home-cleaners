import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/forms/password-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Reset password — Renvyora" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <p className="eyebrow">Account recovery</p>
        <h1 className="font-display text-[2.2rem] font-light leading-tight tracking-[-0.03em] text-forest-950">
          Reset your
          <br />
          password
        </h1>
        <p className="text-[0.9rem] text-ink-500">
          Enter your email and we will send a secure reset link. It expires in 60 minutes.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-40 w-full" rounded="lg" />}>
        <ForgotPasswordForm />
      </Suspense>
    </div>
  );
}
