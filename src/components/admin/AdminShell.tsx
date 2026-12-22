"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { VOCABULARY_TYPES } from "@/lib/registry";

const VOCAB_ENTRIES = Object.entries(VOCABULARY_TYPES);

export function AdminShell({
  title,
  heading,
  userName,
  pathname,
  toast,
  children,
}: {
  title?: string;
  heading?: string;
  userName: string;
  pathname: string;
  toast?: { type: "success" | "error"; message: string } | null;
  children: React.ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);

  const linkClass = (active: boolean) =>
    active ? "font-medium text-burgundy" : "text-charcoal/85 hover:text-burgundy";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen overflow-y-auto border-r border-border bg-ivory py-6 lg:block">
        <Link href="/" className="block px-5 font-display text-base leading-tight text-charcoal">
          The <span className="text-burgundy">Cinta</span> Library
        </Link>
        <p className="mt-1 px-5 text-caption text-muted">Administration</p>

        <nav className="mt-8 px-5" aria-label="Administration navigation">
          <ul className="space-y-1">
            <li>
              <Link href="/admin" className={linkClass(pathname === "/admin")}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link href="/admin/items" className={linkClass(pathname.startsWith("/admin/items"))}>
                Catalogue items
              </Link>
            </li>
          </ul>

          <p className="mb-2 mt-7 text-caption text-muted">Vocabulary</p>
          <ul className="space-y-1">
            {VOCAB_ENTRIES.map(([type, config]) => (
              <li key={type}>
                <Link
                  href={`/admin/vocabulary/${type}`}
                  className={linkClass(pathname === `/admin/vocabulary/${type}`)}
                >
                  {config.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mb-2 mt-7 text-caption text-muted">System</p>
          <ul className="space-y-1">
            <li>
              <Link href="/admin/users" className={linkClass(pathname.startsWith("/admin/users"))}>
                Users
              </Link>
            </li>
          </ul>
        </nav>
        <Link href="/" className="mt-8 block px-5 text-sm text-muted hover:text-burgundy">
          View public site ↗
        </Link>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-border bg-ivory">
          <div className="flex items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-4">
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center text-sm text-charcoal transition-colors duration-150 hover:text-burgundy lg:hidden"
                aria-controls="admin-nav"
                aria-expanded={navOpen}
                onClick={() => setNavOpen((open) => !open)}
              >
                Menu
              </button>
              <h1 className="truncate font-display text-lg font-normal text-charcoal sm:text-xl">
                {heading ?? title ?? "Administration"}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="hidden text-sm text-muted sm:inline">{userName}</span>
              <form method="POST" action="/api/auth/logout">
                <button type="submit" className="text-sm text-burgundy hover:underline">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </header>

        <nav
          id="admin-nav"
          hidden={!navOpen}
          className={`mobile-panel border-b border-border bg-ivory lg:hidden ${navOpen ? "" : "hidden"}`}
          aria-label="Administration navigation"
        >
          <div className="grid max-h-[70vh] grid-cols-2 gap-x-5 gap-y-2 overflow-y-auto px-5 py-4">
            <Link href="/admin" onClick={() => setNavOpen(false)} className="nav-link">
              Dashboard
            </Link>
            <Link href="/admin/items" onClick={() => setNavOpen(false)} className="nav-link">
              Catalogue items
            </Link>
            {VOCAB_ENTRIES.map(([type, config]) => (
              <Link
                key={type}
                href={`/admin/vocabulary/${type}`}
                onClick={() => setNavOpen(false)}
                className="nav-link"
              >
                {config.label}
              </Link>
            ))}
            <Link href="/admin/users" onClick={() => setNavOpen(false)} className="nav-link">
              Users
            </Link>
            <Link href="/" onClick={() => setNavOpen(false)} className="nav-link">
              View public site
            </Link>
          </div>
        </nav>

        <main id="main-content" className="px-5 py-8 sm:px-8 sm:py-10">
          {toast ? (
            <div className={`notice mb-6 ${toast.type === "success" ? "notice-success" : "notice-error"}`}>
              {toast.message}
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
