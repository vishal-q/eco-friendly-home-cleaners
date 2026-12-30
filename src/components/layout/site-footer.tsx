import Link from "next/link";
import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All products" },
      { href: "/starter-kits", label: "Starter kits" },
      { href: "/refills", label: "Refill pods" },
      { href: "/bundles", label: "Bundles" },
      { href: "/services", label: "Services" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/blog", label: "Blog" },
      { href: "/careers", label: "Careers" },
      { href: "/clients-partners", label: "Partners" },
      { href: "/testimonials", label: "Reviews" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/faqs", label: "FAQs" },
      { href: "/support", label: "Help centre" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/account/support", label: "Your tickets" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/privacy", label: "Privacy policy" },
      { href: "/legal/terms", label: "Terms of service" },
      { href: "/legal/accessibility", label: "Accessibility" },
      { href: "/sustainability", label: "Sustainability" },
      { href: "/ingredients-and-safety", label: "Safety info" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest-950 text-sand-100">
      {/* Main footer grid */}
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_3fr]">
          {/* Brand column */}
          <div className="space-y-5">
            <Logo tone="light" showTagline />
            <p className="max-w-xs text-[0.88rem] leading-relaxed text-sand-300/70">
              Refillable glass bottles and concentrated cleaning pods.
              Keep the bottle. Refill with a pod. Follow the steps.
            </p>
            {/* Social stub — links added when available */}
            <div className="flex gap-2">
              {["instagram", "twitter", "linkedin"].map((s) => (
                <span
                  key={s}
                  className="grid size-9 place-items-center rounded-xl border border-sand-100/10 text-sand-400/50 transition-colors hover:border-sand-100/25 hover:text-sand-200 cursor-not-allowed"
                  title={`${s} (coming soon)`}
                  aria-hidden="true"
                >
                  <span className="text-[0.6rem] font-semibold uppercase">{s.slice(0, 2)}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="mb-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-sand-400/70">
                  {column.title}
                </h2>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[0.88rem] text-sand-300/60 transition-colors hover:text-sand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-400"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-3 border-t border-sand-100/8 pt-7 text-[0.78rem] text-sand-400/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Renvyora. All rights reserved.</p>
          <p className="max-w-lg leading-relaxed">
            Product names, prices and safety text in this build are placeholders pending approval. Nothing here is a certified product claim.
          </p>
        </div>
      </div>
    </footer>
  );
}
