import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/forms/password-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl text-forest-950">Reset your password</h1>
        <p className="text-sm text-ink-600">
          Enter the email address of your account and we will send a link to choose
          a new password.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-48 w-full" rounded="lg" />}>
        <ForgotPasswordForm />
      </Suspense>
    </div>
  );
}
