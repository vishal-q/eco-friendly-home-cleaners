import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sand-50 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
          <Compass className="size-5" aria-hidden="true" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
          404
        </p>
        <h1 className="font-display text-3xl text-forest-950">
          This page is not here
        </h1>
        <p className="text-sm leading-relaxed text-ink-600">
          The link may be old, or the product may have moved. Try the shop, or
          contact support if a QR code on a label brought you here.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link href="/products" className={buttonStyles({})}>
            Shop products
          </Link>
          <Link
            href="/support"
            className={buttonStyles({ variant: "outline" })}
          >
            Get help
          </Link>
        </div>
      </div>
    </main>
  );
}
