"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  MapPin,
  Repeat,
  LifeBuoy,
  MessageSquareQuote,
  UserRound,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/subscriptions", label: "Subscriptions", icon: Repeat },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/support", label: "Support tickets", icon: LifeBuoy },
  { href: "/account/feedback", label: "Feedback", icon: MessageSquareQuote },
  { href: "/account/profile", label: "Profile", icon: UserRound },
];

export function CustomerShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/account" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-dvh bg-sand-50">
      <a href="#account-main" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-sand-200 bg-sand-50/90 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden rounded-full border border-sand-300 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink-500 sm:inline">
              Customer area
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-ink-800">{userName}</p>
              <p className="text-xs text-ink-400">{userEmail}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-md px-2 py-2 text-sm text-ink-600 transition-colors hover:text-forest-900"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
            <Link
              href="/products"
              className="hidden items-center gap-1.5 rounded-md px-2 py-2 text-sm text-ink-600 transition-colors hover:text-forest-900 md:flex"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Shop
            </Link>
          </div>
        </div>
      </header>

      <div className="container-page py-6 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-10">
          <nav
            aria-label="Account"
            className="min-w-0 max-w-full lg:sticky lg:top-6 lg:self-start"
          >
            {/* Mobile: horizontal scroll strip. Desktop: vertical list. */}
            <ul className="flex w-full max-w-full gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
              {links.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <li key={link.href} className="shrink-0">
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-forest-900 font-medium text-sand-50"
                          : "text-ink-600 hover:bg-sand-100 hover:text-ink-900",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div id="account-main" className="min-w-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
