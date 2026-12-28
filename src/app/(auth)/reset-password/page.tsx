import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/forms/password-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl text-forest-950">Choose a new password</h1>
        <p className="text-sm text-ink-600">
          Set the new password for your account. Every other session is signed out
          once the password changes.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full" rounded="lg" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
