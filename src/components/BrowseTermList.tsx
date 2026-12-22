"use client";

import { useState } from "react";
import Link from "next/link";
import type { Translations } from "@/lib/i18n";
import { formatTermLabel } from "@/lib/format";

type Term = { id: number | string; name: string; count: number; href: string };

export function BrowseTermList({
  terms,
  dict,
  emptyLabel,
  layout = "list",
}: {
  terms: Term[];
  dict: Translations;
  emptyLabel: string;
  layout?: "list" | "grid";
}) {
  const [showEmpty, setShowEmpty] = useState(false);
  const emptyCount = terms.filter((t) => t.count === 0).length;
  const visible = showEmpty ? terms : terms.filter((t) => t.count > 0);
  const isGrid = layout === "grid";

  return (
    <>
      {visible.length > 0 ? (
        <ul className={isGrid ? "grid grid-cols-1 md:grid-cols-2 md:gap-x-8" : "divide-y divide-border"}>
          {visible.map((term) => (
            <li key={String(term.id)} className={isGrid ? "border-b border-border" : undefined}>
              <Link
                href={term.href}
                className="group flex min-h-[52px] items-center justify-between gap-4 rounded-sm px-4 py-3.5 transition-colors hover:bg-paper-muted"
              >
                <span className="min-w-0 font-display text-lg leading-snug text-charcoal transition-colors group-hover:text-burgundy sm:text-[1.2rem]">
                  {formatTermLabel(term.name, dict)}
                </span>
                <span className="inline-flex min-w-[2rem] shrink-0 items-center justify-center rounded-full bg-paper-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted">
                  {term.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-sm text-muted">{emptyLabel}</p>
      )}

      {emptyCount > 0 ? (
        <div className="mt-6 pt-2">
          <button
            type="button"
            onClick={() => setShowEmpty((v) => !v)}
            className="inline-flex items-center rounded-md border border-border bg-transparent px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-paper-muted hover:text-charcoal"
            aria-expanded={showEmpty}
          >
            {showEmpty ? dict.catalogue.hide_empty : `${dict.catalogue.show_empty} (${emptyCount})`}
          </button>
        </div>
      ) : null}
    </>
  );
}
