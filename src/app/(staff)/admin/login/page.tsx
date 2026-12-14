import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { SignInForm } from "@/components/forms/auth-forms";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-forest-950 px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-white p-6 shadow-lift sm:p-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-forest-800">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Staff access
          </span>
          <h1 className="font-display text-3xl text-forest-950">Verde Home admin</h1>
          <p className="text-sm text-ink-600">
            Sign in with an administrator account. Access is checked on the server.
          </p>
        </div>
        <Suspense fallback={<Skeleton className="h-64 w-full" rounded="lg" />}>
          <SignInForm />
        </Suspense>
        <p className="text-center text-xs text-ink-400">
          Customers should use the{" "}
          <Link href="/sign-in" className="underline decoration-forest-300 underline-offset-4">
            storefront sign in
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
