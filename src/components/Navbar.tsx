"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Translations } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const Chevron = () => (
  <svg className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z" clipRule="evenodd" />
  </svg>
);

const SearchIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
  </svg>
);

export function Navbar({
  dict,
  locale,
  pathname,
  isAdmin,
}: {
  dict: Translations;
  locale: Locale;
  pathname: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUrl, setCurrentUrl] = useState(pathname);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCurrentUrl(pathname + window.location.search);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const navItems = [
    { label: dict.nav.catalogue, href: "/catalogue" },
    { label: dict.nav.authors, href: "/browse/authors" },
    { label: dict.nav.topics, href: "/browse/topics" },
    { label: dict.nav.about, href: "/about" },
  ];

  useEffect(() => {
    if (!mobileOpen && !searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 20);
  }, [searchOpen]);

  const localeHref = (target: Locale) =>
    `/api/locale?locale=${target}&return=${encodeURIComponent(currentUrl)}`;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  };

  return (
    <header className="site-header sticky top-0 z-30 border-b border-border bg-ivory">
      <div className="container-site">
        <div className="flex min-h-[4.25rem] items-center justify-between gap-3 py-2.5 sm:gap-5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={dict.nav.home_aria}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cintasia-logo.jpg"
              alt="CINTAsia"
              loading="lazy"
              decoding="async"
              width={96}
              height={32}
              className="h-8 w-auto max-w-[4.5rem] shrink-0 object-contain sm:max-w-[6rem]"
            />
            <span className="hidden font-display text-base leading-tight text-charcoal sm:inline sm:text-lg">
              The <span className="text-burgundy">Cinta</span> Library
            </span>
          </Link>

          <nav className="hidden items-center gap-5 xl:gap-7 lg:flex" aria-label={dict.nav.primary}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive(item.href) ? "active font-semibold text-charcoal border-b-2 border-burgundy" : ""}`}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <label className="sr-only" htmlFor="site-language">{dict.nav.language}</label>
            <div className="relative hidden sm:block">
              <select
                id="site-language"
                className="h-10 appearance-none rounded-[var(--radius-md)] border border-border bg-paper py-1 pl-3 pr-8 text-xs text-muted transition-colors duration-150 focus:border-burgundy focus:outline-none focus:ring-0 focus:shadow-[var(--shadow-focus)]"
                title={dict.nav.language_help}
                value={locale}
                onChange={(e) => { window.location.href = localeHref(e.target.value as Locale); }}
              >
                <option value="en">EN</option>
                <option value="id">ID</option>
                <option value="fr">FR</option>
              </select>
              <Chevron />
            </div>

            {searchOpen ? (
              <form onSubmit={submitSearch} role="search" aria-label={dict.nav.search_catalogue} className="flex items-center gap-2">
                <label className="sr-only" htmlFor="global-nav-search">{dict.catalogue.search_label}</label>
                <input
                  ref={searchInputRef}
                  id="global-nav-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={dict.catalogue.search_placeholder}
                  className="h-10 w-40 rounded-full border border-border bg-paper px-3 text-sm text-charcoal placeholder:text-faint focus:border-burgundy focus:outline-none sm:w-56"
                  autoComplete="off"
                />
                <button type="submit" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-burgundy bg-burgundy text-white transition-colors hover:bg-burgundy-dark" aria-label={dict.home.search_button}>
                  <SearchIcon />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-paper text-muted transition-colors duration-150 hover:border-burgundy hover:bg-paper-muted hover:text-burgundy"
                aria-label={dict.nav.search_catalogue}
                aria-expanded={searchOpen}
              >
                <SearchIcon />
              </button>
            )}

            {isAdmin ? (
              <Link href="/admin" className="nav-link hidden h-10 items-center sm:inline-flex">
                {dict.nav.admin}
              </Link>
            ) : null}

            <button
              type="button"
              className="inline-flex h-10 items-center px-1 text-sm text-charcoal transition-colors duration-150 hover:text-burgundy lg:hidden"
              aria-controls="mobile-nav"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {dict.nav.menu}
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!mobileOpen}
        className={`mobile-panel border-t border-border bg-ivory lg:hidden ${mobileOpen ? "" : "hidden"}`}
      >
        <nav className="container-site grid grid-cols-2 gap-x-5 gap-y-1 py-4" aria-label={dict.nav.mobile}>
          <Link href="/" onClick={() => setMobileOpen(false)} className={`nav-link inline-flex min-h-[44px] items-center ${isActive("/") ? "active" : ""}`} aria-current={isActive("/") ? "page" : undefined}>
            {dict.nav.home}
          </Link>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`nav-link inline-flex min-h-[44px] items-center ${isActive(item.href) ? "active font-semibold text-charcoal border-b-2 border-burgundy" : ""}`} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          {[
            ["/browse/series", dict.nav.series],
            ["/browse/geography", dict.nav.geography],
            ["/browse/languages", dict.nav.languages],
            ["/browse/item-types", dict.nav.item_types],
            ["/browse/physical-media", dict.nav.physical_media],
            ["/contact", dict.nav.contact],
            ...(isAdmin ? [["/admin", dict.nav.administration]] : []),
          ].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`nav-link inline-flex min-h-[44px] items-center ${isActive(href) ? "active" : ""}`} aria-current={isActive(href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="container-site mt-3 border-t border-border pt-3 text-xs text-faint sm:hidden">
          <span className="mr-2">{dict.nav.language}:</span>
          {(["en", "id", "fr"] as Locale[]).map((loc, index) => (
            <span key={loc}>
              {index > 0 ? <span className="mx-1 text-border-strong">/</span> : null}
              <a href={localeHref(loc)} className={locale === loc ? "text-charcoal font-medium" : "hover:text-burgundy"}>
                {loc.toUpperCase()}
              </a>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
