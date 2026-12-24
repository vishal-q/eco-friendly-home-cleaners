import Link from "next/link";
import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All products" },
      { href: "/services", label: "Services" },
      { href: "/starter-kits", label: "Starter kits" },
      { href: "/refills", label: "Refills" },
      { href: "/bundles", label: "Bundles" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/blog", label: "Blog and insights" },
      { href: "/careers", label: "Careers" },
      { href: "/clients-partners", label: "Clients and partners" },
      { href: "/testimonials", label: "Testimonials" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/faqs", label: "FAQs" },
      { href: "/support", label: "Help centre" },
      { href: "/account/support", label: "Your tickets" },
      { href: "/legal/shipping-returns", label: "Shipping and returns" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/privacy", label: "Privacy policy" },
      { href: "/legal/terms", label: "Terms of service" },
      { href: "/legal/accessibility", label: "Accessibility statement" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/sustainability", label: "Sustainability" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-sand-200 bg-forest-950 text-sand-100">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2.6fr]">
          <div className="space-y-4">
            <Logo tone="light" showTagline />
            <p className="max-w-xs text-sm leading-relaxed text-sand-200/80">
              Refillable glass bottles and dissolvable cleaning pods. Less
              packaging, the same routine.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-4"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sand-300">
                  {column.title}
                </h2>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="rounded-xs text-sm text-sand-100/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-300"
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

        <div className="mt-10 flex flex-col gap-4 border-t border-sand-100/15 pt-6 text-xs text-sand-300/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Renvyora. All rights reserved.
          </p>
          <p className="max-w-xl leading-relaxed">
            Product names, prices, contents, ingredients and safety statements
            shown in this build are placeholders. Nothing here is a certified or
            approved product claim.
          </p>
        </div>
      </div>
    </footer>
  );
}
