import type { Metadata } from "next";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Create account — Renvyora" };

export default function SignUpPage() {
  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <p className="eyebrow">Join Renvyora</p>
        <h1 className="font-display text-[2.2rem] font-light leading-tight tracking-[-0.03em] text-forest-950">
          Create your
          <br />
          account
        </h1>
        <p className="text-[0.9rem] text-ink-500">
          Free account. No card needed. Delete it any time.
        </p>
      </div>
      <SignUpForm />
    </div>
  );
}
