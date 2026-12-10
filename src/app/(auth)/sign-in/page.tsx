import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/forms/auth-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl text-forest-950">Welcome back</h1>
        <p className="text-sm text-ink-600">
          Sign in to see your orders, refill plans and support tickets.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full" rounded="lg" />}>
        <SignInForm />
      </Suspense>
    </div>
  );
}
