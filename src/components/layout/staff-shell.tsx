"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, ChevronDown, ExternalLink, Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { staffAreas, type StaffArea } from "@/lib/staff-nav";

/**
 * Shared dashboard chrome for the four staff areas. Permission filtering is
 * added in Phase 5; in this phase every area is open for visual review.
 */
export function StaffShell({
  area,
  children,
  userName,
  userEmail,
}: {
  area: StaffArea;
  children: React.ReactNode;
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, nav } = staffAreas[area];
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function signOut() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/sign-in");
    router.refresh();
  }
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-dvh bg-sand-50">
      <a href="#staff-main" className="skip-link">
        Skip to main content
      </a>

      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-sand-800/10 bg-forest-950 px-4 py-5 text-sand-100 transition-transform duration-200 lg:static lg:z-auto lg:w-auto lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Staff navigation"
        >
          <div className="flex items-center justify-between">
            <Logo tone="light" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="grid size-9 place-items-center rounded-full text-sand-200 hover:bg-white/10 lg:hidden"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-6 rounded-md bg-white/5 px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-sand-300">
            {role}
          </p>

          <nav className="mt-5 space-y-6">
            {nav.map((group) => (
              <div key={group.title}>
                <p className="px-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-sand-300/70">
                  {group.title}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                            active
                              ? "bg-sand-50/12 font-medium text-white"
                              : "text-sand-200/80 hover:bg-white/5 hover:text-white",
                          )}
                        >
                          <Icon className="size-4 shrink-0" aria-hidden="true" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-8 border-t border-white/10 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-sand-300 transition-colors hover:text-white"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              View public site
            </Link>
          </div>
        </aside>

        {open ? (
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-forest-950/40 backdrop-blur-sm lg:hidden"
          />
        ) : null}

        {/* Main column */}
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 border-b border-sand-200 bg-sand-50/90 backdrop-blur-md">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation"
                className="grid size-10 place-items-center rounded-full text-ink-700 hover:bg-sand-100 lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <Badge tone="warning">Design preview</Badge>
                <span className="hidden text-xs text-ink-500 sm:inline">
                  No live data is shown
                </span>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative grid size-10 place-items-center rounded-full text-ink-600 hover:bg-sand-100"
                >
                  <Bell className="size-4.5" aria-hidden="true" />
                  <span className="absolute right-2 top-2 size-1.5 rounded-full bg-clay-500" />
                </button>

                <details className="group relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-2.5 [&::-webkit-details-marker]:hidden">
                    <span className="grid size-8 place-items-center rounded-full bg-forest-100 text-xs font-semibold text-forest-800">
                      {initials || "ST"}
                    </span>
                    <span className="hidden max-w-28 truncate text-xs text-ink-600 sm:inline">
                      {userName}
                    </span>
                    <ChevronDown
                      className="size-3.5 text-ink-400 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="absolute right-0 mt-2 w-56 rounded-lg border border-sand-200 bg-white p-1.5 shadow-lift">
                    <div className="px-2.5 py-2">
                      <p className="truncate text-xs font-medium text-ink-800">
                        {userName}
                      </p>
                      <p className="truncate text-[0.7rem] text-ink-400">
                        {userEmail}
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="block rounded-md px-2.5 py-2 text-sm text-ink-700 hover:bg-sand-100"
                    >
                      Go to public site
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      className="w-full rounded-md px-2.5 py-2 text-left text-sm text-ink-700 hover:bg-sand-100"
                    >
                      Sign out
                    </button>
                  </div>
                </details>
              </div>
            </div>
          </header>

          <main id="staff-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
