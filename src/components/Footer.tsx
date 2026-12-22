"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/types";
import type { Translations } from "@/lib/i18n";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "id", label: "ID" },
  { code: "fr", label: "FR" },
];

export function Footer({ dict, locale }: { dict: Translations; locale: Locale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const returnTo = qs ? `${pathname}?${qs}` : pathname;
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-paper-muted/60 md:mt-24">
      <div className="container-site py-12 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] lg:gap-12">
          <div className="max-w-sm">
            <p className="font-display text-lg text-charcoal">The Cinta Library</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{dict.footer.tagline}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.footer.browse}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/catalogue">{dict.nav.catalogue}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/browse/authors">{dict.nav.authors}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/browse/topics">{dict.nav.topics}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/browse/geography">{dict.nav.geography}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.footer.collection}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/about">{dict.nav.about}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/contact">{dict.nav.contact}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/browse/series">{dict.nav.series}</Link></li>
              <li><Link className="text-muted transition-colors hover:text-burgundy" href="/browse/languages">{dict.nav.languages}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.footer.project}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a className="text-muted transition-colors hover:text-burgundy" href="https://cint.asia/" target="_blank" rel="noopener">
                  CINTAsia ↗
                </a>
              </li>
              <li>
                <a
                  className="text-muted transition-colors hover:text-burgundy"
                  href="https://europeangamelansociety.com/"
                  target="_blank"
                  rel="noopener"
                >
                  European Gamelan Society ↗
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{dict.footer.copyright.replace(":year", String(year))}</p>
          <nav aria-label={dict.nav.language} className="flex items-center gap-2 text-[0.72rem] tracking-[0.04em]">
            <span className="mr-1 text-muted">{dict.nav.language}:</span>
            {LOCALES.map((l, idx) => (
              <span key={l.code} className="inline-flex items-center gap-2">
                {idx > 0 ? <span className="text-[#D6CCBE]" aria-hidden="true">/</span> : null}
                <Link
                  href={`/api/locale?locale=${l.code}&return=${encodeURIComponent(returnTo)}`}
                  className={`transition-colors ${locale === l.code ? "font-semibold text-charcoal" : "text-muted hover:text-burgundy"}`}
                  aria-current={locale === l.code ? "true" : undefined}
                >
                  {l.label}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
