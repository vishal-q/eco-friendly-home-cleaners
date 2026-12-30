"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell, ChevronDown, ExternalLink, Menu, X, Circle
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { staffAreas, type StaffArea } from "@/lib/staff-nav";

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
    .map((p) => p[0])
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

  const roleColor: Record<string, string> = {
    ADMIN: "bg-clay-600 text-white",
    SUPPORT_AGENT: "bg-info-700/90 text-white",
    PRODUCT_CONTENT_MANAGER: "bg-forest-700 text-sand-50",
    QA_REGULATORY: "bg-warning-700 text-white",
    EDITOR: "bg-forest-500 text-sand-50",
  };

  return (
    <div className="min-h-dvh" style={{ background: "#f7f7f5" }}>
      <a href="#staff-main" className="skip-link">Skip to main content</a>

      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">

        {/* ── SIDEBAR ──────────────────────────────────── */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-[15rem] overflow-y-auto bg-[#071a10] px-3 py-4 text-sand-100 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Staff navigation"
        >
          {/* Logo + close btn */}
          <div className="flex items-center justify-between px-1 pb-5 border-b border-white/8">
            <Logo tone="light" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="grid size-8 place-items-center rounded-lg text-sand-300 hover:bg-white/10 lg:hidden"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Role badge */}
          <div className="mt-4 px-1">
            <span className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em]",
              roleColor[role] ?? "bg-white/10 text-sand-200"
            )}>
              <Circle className="size-1.5 fill-current" aria-hidden="true" />
              {role.replace(/_/g, " ")}
            </span>
          </div>

          {/* Nav groups */}
          <nav className="mt-5 space-y-5">
            {nav.map((group) => (
              <div key={group.title}>
                <p className="mb-1.5 px-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-sand-400/50">
                  {group.title}
                </p>
                <ul className="space-y-0.5">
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
                            "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[0.82rem] transition-all duration-150",
                            active
                              ? "bg-white/12 font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                              : "text-sand-300/70 hover:bg-white/6 hover:text-sand-100",
                          )}
                        >
                          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="mt-8 border-t border-white/8 pt-4 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-[0.78rem] text-sand-400/60 transition-colors hover:text-sand-200"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              View public site
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[0.78rem] text-sand-400/60 transition-colors hover:text-danger-400 text-left"
            >
              <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign out
            </button>
          </div>
        </aside>

        {/* Overlay */}
        {open ? (
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-forest-950/50 backdrop-blur-sm lg:hidden"
          />
        ) : null}

        {/* ── MAIN COLUMN ───────────────────────────────── */}
        <div className="flex min-w-0 flex-col">

          {/* Top header */}
          <header className="sticky top-0 z-30 border-b border-sand-200/80 bg-white/95 backdrop-blur-md">
            <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
              {/* Mobile menu btn */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation"
                className="grid size-9 place-items-center rounded-xl text-ink-600 hover:bg-sand-100 lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>

              {/* Breadcrumb-style current page */}
              <div className="hidden items-center gap-2 text-sm text-ink-500 sm:flex">
                <span className="font-medium text-forest-900">Admin</span>
                <span className="text-sand-300">/</span>
                <span className="capitalize">
                  {pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") ?? "Dashboard"}
                </span>
              </div>

              {/* Right side */}
              <div className="ml-auto flex items-center gap-1.5">
                {/* Notification bell */}
                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative grid size-9 place-items-center rounded-xl text-ink-500 hover:bg-sand-100"
                >
                  <Bell className="size-4" aria-hidden="true" />
                </button>

                {/* User menu */}
                <details className="group relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-sand-200 bg-white px-2 py-1.5 hover:bg-sand-50 [&::-webkit-details-marker]:hidden">
                    <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-forest-700 to-forest-500 text-[0.65rem] font-bold text-sand-50 shadow-soft">
                      {initials || "AD"}
                    </span>
                    <span className="hidden max-w-24 truncate text-[0.8rem] font-medium text-ink-700 sm:block">
                      {userName.split(" ")[0]}
                    </span>
                    <ChevronDown className="size-3 text-ink-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>

                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[var(--shadow-lift)]">
                    {/* User info */}
                    <div className="border-b border-sand-100 px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-forest-700 to-forest-500 text-sm font-bold text-sand-50">
                          {initials || "AD"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">{userName}</p>
                          <p className="truncate text-[0.7rem] text-ink-400">{userEmail}</p>
                        </div>
                      </div>
                      <div className="mt-2.5">
                        <span className={cn(
                          "inline-flex rounded-md px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em]",
                          roleColor[role] ?? "bg-sand-100 text-ink-700"
                        )}>
                          {role.replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>

                    <div className="p-1.5">
                      <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-600 hover:bg-sand-50">
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        Public site
                      </Link>
                      <Link href="/account/security" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-600 hover:bg-sand-50">
                        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                        Security settings
                      </Link>
                      <div className="my-1 h-px bg-sand-100" />
                      <button
                        type="button"
                        onClick={signOut}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 text-left"
                      >
                        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Sign out
                      </button>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </header>

          {/* Page content */}
          <main
            id="staff-main"
            className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
            style={{ background: "#f7f7f5" }}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
