import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1fr]">
      {/* Form column */}
      <div className="flex flex-col justify-center bg-sand-50 px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-[26rem]">
          <Logo showTagline />
          <div className="mt-10">{children}</div>
          <p className="mt-8 text-xs text-ink-400">
            <Link href="/" className="link-underline">
              ← Back to the shop
            </Link>
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-forest-950 lg:flex lg:flex-col lg:justify-end">
        {/* Layered radial gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_10%,#133420_0%,transparent_60%),radial-gradient(ellipse_60%_80%_at_80%_90%,#071a10_0%,transparent_60%)]" />
        {/* Fine organic grid */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="relative p-12 text-sand-100">
          <p className="eyebrow text-forest-300">Refillable cleaning</p>
          <blockquote className="mt-5 max-w-sm font-display text-[2rem] leading-snug text-sand-50">
            Fill the bottle. Drop in a pod. Follow the steps on the label.
          </blockquote>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand-300/75">
            Your account keeps orders, refill plans and support in one place.
          </p>
          {/* Decorative circle */}
          <div className="absolute right-10 top-10 h-64 w-64 rounded-full border border-sand-50/5" />
          <div className="absolute right-16 top-16 h-40 w-40 rounded-full border border-sand-50/8" />
        </div>
      </aside>
    </div>
  );
}
