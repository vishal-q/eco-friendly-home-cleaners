import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import {
  IMG_BOTTLE_HERO,
  IMG_PODS_HERO,
  IMG_LIFESTYLE_KITCHEN,
  IMG_STARTER_KIT,
} from "@/lib/products/images";

const features = [
  { icon: "✦", text: "Reusable glass bottle" },
  { icon: "◈", text: "Concentrated pod refills" },
  { icon: "⌘", text: "QR preparation steps" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-scene min-h-dvh lg:grid lg:grid-cols-[1fr_1fr]">

      {/* ── LEFT: Form ───────────────────────────────── */}
      <div className="flex flex-col px-6 py-10 sm:px-10">
        {/* Back to shop */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-forest-800"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to shop
        </Link>

        {/* Logo */}
        <div className="mt-10 lg:mt-14">
          <Logo showTagline />
        </div>

        {/* Form */}
        <div className="mx-auto mt-10 w-full max-w-[22rem] flex-1 lg:mt-12">
          {children}
        </div>

        {/* Social proof */}
        <div className="mt-10 flex items-center gap-3">
          {/* Avatar stack */}
          <div className="avatar-stack">
            {["V", "A", "R", "S"].map((initial) => (
              <span
                key={initial}
                className="grid size-7 place-items-center rounded-full border-2 border-sand-50 bg-gradient-to-br from-forest-700 to-forest-400 text-[0.6rem] font-bold text-sand-50 shadow-soft"
              >
                {initial}
              </span>
            ))}
          </div>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="size-2.5 fill-clay-500 text-clay-500" aria-hidden="true" />
              ))}
            </div>
            <p className="text-[0.72rem] text-ink-500">
              Trusted by home-care customers
            </p>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Premium product visual panel ──────── */}
      <aside className="relative hidden overflow-hidden lg:block" style={{ background: "#071a10" }}>

        {/* Atmospheric background */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 20% 30%, rgba(42,107,67,.6) 0%, transparent 55%), radial-gradient(ellipse 50% 70% at 80% 70%, rgba(4,15,9,.95) 0%, transparent 60%)",
          }}
          aria-hidden="true"
        />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
          aria-hidden="true"
        />

        {/* Orbital rings */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-sand-50/5 spin-slow" aria-hidden="true" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-sand-50/8" aria-hidden="true" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full border border-forest-400/10" aria-hidden="true" />

        {/* Particle dots */}
        {[
          { size: 4, top: "20%", left: "30%", delay: "0s", color: "rgba(74,143,98,.5)" },
          { size: 6, top: "40%", left: "70%", delay: "1s", color: "rgba(170,208,184,.4)" },
          { size: 3, top: "65%", left: "25%", delay: "2s", color: "rgba(74,143,98,.3)" },
          { size: 5, top: "75%", left: "60%", delay: "0.5s", color: "rgba(212,234,219,.5)" },
        ].map((p, i) => (
          <div
            key={i}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              top: p.top,
              left: p.left,
              background: p.color,
              animationDelay: p.delay,
              animationDuration: `${3 + i}s`,
            }}
            aria-hidden="true"
          />
        ))}

        {/* Content */}
        <div className="relative flex h-full flex-col justify-between p-10">

          {/* Top: collage of product images */}
          <div className="grid grid-cols-2 gap-3">
            {/* Large main image */}
            <div className="bottle-3d col-span-2 overflow-hidden rounded-3xl border border-sand-50/10 shadow-[0_32px_64px_rgba(0,0,0,.5)]">
              <Image
                src={IMG_BOTTLE_HERO}
                alt="Renvyora glass spray bottle"
                width={500}
                height={320}
                className="h-52 w-full object-cover"
                priority
              />
            </div>
            {/* Two smaller images */}
            <div className="overflow-hidden rounded-2xl border border-sand-50/10">
              <Image
                src={IMG_PODS_HERO}
                alt="Cleaning pods"
                width={240}
                height={160}
                className="h-28 w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-sand-50/10">
              <Image
                src={IMG_STARTER_KIT}
                alt="Starter kit"
                width={240}
                height={160}
                className="h-28 w-full object-cover"
              />
            </div>
          </div>

          {/* Bottom: brand message */}
          <div className="space-y-5">
            <div>
              <p className="eyebrow text-forest-300">Renvyora</p>
              <blockquote className="mt-3 font-display text-[1.9rem] font-light leading-snug text-sand-50">
                Fill the bottle.
                <br />
                Drop in a pod.
                <br />
                <span className="text-gradient-green">Clean smarter.</span>
              </blockquote>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2">
              {features.map((f) => (
                <span key={f.text} className="step-pill">
                  <span className="text-forest-400">{f.icon}</span>
                  {f.text}
                </span>
              ))}
            </div>

            {/* Stats row */}
            <div className="flex gap-6 border-t border-sand-50/8 pt-5">
              {[
                { n: "1", label: "glass bottle" },
                { n: "∞", label: "refills" },
                { n: "0", label: "plastic waste" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-display text-2xl font-light text-sand-50">{s.n}</p>
                  <p className="text-[0.72rem] text-sand-400/70">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
