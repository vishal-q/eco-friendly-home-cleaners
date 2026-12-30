"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/products", label: "Shop" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [menuOpen]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-sand-50/95 shadow-[0_1px_0_rgba(4,15,9,0.06),0_8px_32px_-8px_rgba(4,15,9,0.12)] backdrop-blur-xl"
          : "border-b border-sand-200/60 bg-sand-50/88 backdrop-blur-md",
      )}
    >
      {/* Top announcement bar */}
      <div className="hidden bg-forest-950 sm:block">
        <div className="container-page flex items-center justify-between py-2 text-[0.68rem] tracking-[0.14em]">
          <p className="text-sand-400/80">Refillable glass bottles · Concentrated cleaning pods</p>
          <Link href="/how-it-works" className="flex items-center gap-1.5 text-sand-300/70 transition-colors hover:text-sand-100">
            How it works <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Main nav row */}
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-6">
        <Logo />

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "relative rounded-xl px-3.5 py-2 text-[0.88rem] font-medium transition-colors",
                    isActive(item.href)
                      ? "text-forest-900 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-forest-700"
                      : "text-ink-500 hover:bg-forest-50 hover:text-forest-900",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Action icons */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="site-search"
            aria-label="Search"
            className="grid size-10 place-items-center rounded-xl text-ink-500 transition-colors hover:bg-forest-50 hover:text-forest-900"
          >
            {searchOpen ? <X className="size-4.5" aria-hidden="true" /> : <Search className="size-4.5" aria-hidden="true" />}
          </button>

          <Link
            href="/account"
            aria-label="Your account"
            className="hidden size-10 place-items-center rounded-xl text-ink-500 transition-colors hover:bg-forest-50 hover:text-forest-900 sm:grid"
          >
            <User className="size-4.5" aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label="Your bag"
            className="relative grid size-10 place-items-center rounded-xl text-ink-500 transition-colors hover:bg-forest-50 hover:text-forest-900"
          >
            <ShoppingBag className="size-4.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-xl text-ink-500 transition-colors hover:bg-forest-50 hover:text-forest-900 lg:hidden"
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Search panel */}
      {searchOpen ? (
        <div id="site-search" className="border-t border-sand-200/60 bg-white/96 backdrop-blur-sm">
          <form action="/products" className="container-page flex gap-3 py-3" role="search">
            <label htmlFor="hdr-search" className="sr-only">Search products</label>
            <input
              id="hdr-search"
              name="q"
              type="search"
              autoFocus
              placeholder="Search bottles, refills and kits…"
              className="h-11 flex-1 rounded-2xl border border-sand-300 bg-sand-50 px-4 text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:border-forest-500 focus:bg-white focus-visible:outline-2 focus-visible:outline-forest-600/40"
            />
            <button type="submit" className={buttonStyles({ size: "md" })}>Search</button>
          </form>
        </div>
      ) : null}

      {/* Mobile menu */}
      {menuOpen ? (
        <div id="mobile-menu" className="border-t border-sand-200/60 bg-white/97 backdrop-blur-md lg:hidden">
          <nav aria-label="Mobile" className="container-page pb-6 pt-3">
            <ul className="space-y-0.5">
              {[
                ...navigation,
                { href: "/faqs", label: "FAQs" },
                { href: "/testimonials", label: "Testimonials" },
                { href: "/support", label: "Help and support" },
                { href: "/account", label: "Your account" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center rounded-xl px-3 py-3 text-[0.95rem] font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-forest-50 text-forest-900"
                        : "text-ink-600 hover:bg-sand-100",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-sand-200 pt-4">
              <Link href="/products" className={buttonStyles({ className: "w-full" })}>
                Shop the range <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
