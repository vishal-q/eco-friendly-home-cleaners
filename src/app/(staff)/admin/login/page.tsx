import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { SignInForm } from "@/components/forms/auth-forms";
import { Skeleton } from "@/components/ui/feedback";
import { Logo } from "@/components/layout/logo";
import { IMG_LIFESTYLE_KITCHEN, IMG_BOTTLE_DETAIL, IMG_PODS_PACK_12 } from "@/lib/products/images";

export const metadata: Metadata = { title: "Admin sign in — Renvyora" };

export default function AdminLoginPage() {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1fr_1fr]" style={{ background: "#071a10" }}>

      {/* ── LEFT: dark brand panel ──────────────── */}
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between p-12">
        {/* BG gradients */}
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 60% 60% at 20% 30%, rgba(42,107,67,.5) 0%, transparent 55%)" }}
          aria-hidden="true" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "60px 60px" }}
          aria-hidden="true" />
        {/* Orbital */}
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full border border-sand-50/5 spin-slow" aria-hidden="true" />

        {/* Content */}
        <div className="relative">
          <Logo tone="light" showTagline />
        </div>

        <div className="relative space-y-6">
          {/* Product image mosaic */}
          <div className="grid grid-cols-3 gap-2.5">
            {[IMG_LIFESTYLE_KITCHEN, IMG_BOTTLE_DETAIL, IMG_PODS_PACK_12].map((src, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-sand-50/10">
                <Image src={src} alt="" width={160} height={120} className="h-28 w-full object-cover" />
              </div>
            ))}
          </div>

          <div>
            <p className="eyebrow text-forest-300">Admin access</p>
            <h2 className="mt-2 font-display text-[1.9rem] font-light text-sand-50 leading-snug">
              Manage the full<br />Renvyora store.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {["Products", "Orders", "Customers", "Analytics", "Content"].map((item) => (
              <span key={item} className="step-pill text-[0.72rem]">{item}</span>
            ))}
          </div>
        </div>

        <p className="relative text-[0.72rem] text-sand-400/50">
          Renvyora admin panel — authorised staff only
        </p>
      </div>

      {/* ── RIGHT: login form ───────────────────── */}
      <div className="flex flex-col items-center justify-center px-6 py-14" style={{ background: "#faf8f3" }}>
        <div className="w-full max-w-[22rem] space-y-7">
          {/* Mobile logo */}
          <div className="lg:hidden">
            <Logo />
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-2xl border border-forest-200 bg-forest-50 px-3.5 py-2">
            <ShieldCheck className="size-4 text-forest-700" aria-hidden="true" />
            <span className="text-[0.78rem] font-semibold text-forest-800">Staff &amp; Admin access</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-[2.2rem] font-light leading-tight tracking-[-0.03em] text-forest-950">
              Admin<br />sign in
            </h1>
            <p className="text-[0.88rem] text-ink-500">
              Your account must have the Admin role and MFA enabled.
            </p>
          </div>

          <Suspense fallback={<Skeleton className="h-56 w-full" rounded="lg" />}>
            <SignInForm />
          </Suspense>

          <p className="text-center text-[0.78rem] text-ink-400">
            Customer?{" "}
            <Link href="/sign-in" className="font-medium text-forest-700 underline underline-offset-4">
              Use the storefront sign-in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
