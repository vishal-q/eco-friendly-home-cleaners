import type { Metadata } from "next";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl text-forest-950">
          Create your account
        </h1>
        <p className="text-sm text-ink-600">
          Needed for orders, refill plans and support. You can delete it at any
          time.
        </p>
      </div>
      <SignUpForm />
    </div>
  );
}
