"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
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

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-md">
      <div className="hidden bg-forest-950 text-sand-100 sm:block">
        <div className="container-page flex items-center justify-between py-2 text-[0.72rem] tracking-wide">
          <p>Refill the bottle. Drop in a pod. Clean the home.</p>
          <Link href="/how-it-works" className="link-underline text-sand-200">
            See how it works
          </Link>
        </div>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-18">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm transition-colors",
                    isActive(item.href)
                      ? "font-medium text-forest-900"
                      : "text-ink-600 hover:bg-sand-100/70 hover:text-ink-900",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen((open) => !open)}
            aria-expanded={searchOpen}
            aria-controls="site-search"
            aria-label="Search products"
            className="grid size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-sand-100 hover:text-forest-900"
          >
            {searchOpen ? (
              <X className="size-4.5" aria-hidden="true" />
            ) : (
              <Search className="size-4.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/account"
            aria-label="Your account"
            className="hidden size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-sand-100 hover:text-forest-900 sm:grid"
          >
            <User className="size-4.5" aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label="Your bag"
            className="relative grid size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-sand-100 hover:text-forest-900"
          >
            <ShoppingBag className="size-4.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-sand-100 hover:text-forest-900 lg:hidden"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div id="site-search" className="border-t border-sand-200 bg-sand-50">
          <form
            action="/products"
            className="container-page flex items-center gap-3 py-3"
            role="search"
          >
            <label htmlFor="site-search-input" className="sr-only">
              Search products
            </label>
            <input
              id="site-search-input"
              name="q"
              type="search"
              autoFocus
              placeholder="Search bottles, refills and kits"
              className="h-11 flex-1 rounded-lg border border-sand-300 bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400 focus:border-forest-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest-600/40"
            />
            <button type="submit" className={buttonStyles({ size: "md" })}>
              Search
            </button>
          </form>
        </div>
      ) : null}

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-sand-200 bg-sand-50 lg:hidden"
        >
          <nav aria-label="Mobile" className="container-page py-4">
            <ul className="grid gap-0.5">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "block rounded-md px-3 py-3 text-[0.95rem]",
                      isActive(item.href)
                        ? "bg-forest-50 font-medium text-forest-900"
                        : "text-ink-700 hover:bg-sand-100",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/faqs"
                  className="block rounded-md px-3 py-3 text-[0.95rem] text-ink-700 hover:bg-sand-100"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/testimonials"
                  className="block rounded-md px-3 py-3 text-[0.95rem] text-ink-700 hover:bg-sand-100"
                >
                  Testimonials
                </Link>
              </li>
              <li>
                <Link
                  href="/clients-partners"
                  className="block rounded-md px-3 py-3 text-[0.95rem] text-ink-700 hover:bg-sand-100"
                >
                  Clients and partners
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="block rounded-md px-3 py-3 text-[0.95rem] text-ink-700 hover:bg-sand-100"
                >
                  Help and support
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="block rounded-md px-3 py-3 text-[0.95rem] text-ink-700 hover:bg-sand-100"
                >
                  Your account
                </Link>
              </li>
            </ul>
            <Link
              href="/products"
              className={buttonStyles({ className: "mt-4 w-full" })}
            >
              Shop the range
            </Link>
          </nav>
        </div>
      ) : null}

      
    </header>
  );
}
