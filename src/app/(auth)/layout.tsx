import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Logo showTagline />
          <div className="mt-10">{children}</div>
          <p className="mt-8 text-xs text-ink-400">
            <Link href="/" className="link-underline">
              Back to the shop
            </Link>
          </p>
        </div>
      </div>

      <aside className="relative hidden overflow-hidden bg-forest-950 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#1e5233_0%,transparent_60%)]" />
        <div className="relative flex h-full flex-col justify-end p-10 text-sand-100">
          <p className="eyebrow text-forest-200">Refillable cleaning</p>
          <blockquote className="mt-4 max-w-md font-display text-3xl leading-snug text-sand-50">
            Fill the bottle. Drop in a pod. Follow the steps on the label.
          </blockquote>
          <p className="mt-4 max-w-sm text-sm text-sand-200/80">
            Your account keeps orders, refill plans and support threads in one
            place.
          </p>
        </div>
      </aside>
    </div>
  );
}
