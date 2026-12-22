"use client";

import { useEffect, useId, useState } from "react";
import type { Translations } from "@/lib/i18n";
import type { FacetEntry } from "@/lib/types";
import { formatTermLabel } from "@/lib/format";

export function FilterGroup({
  label,
  name,
  entries,
  selected,
  open,
  dict,
}: {
  label: string;
  name: string;
  entries: FacetEntry[];
  selected: string[];
  open: boolean;
  dict: Translations;
}) {
  const uid = useId();
  const [term, setTerm] = useState("");
  const [showEmpty, setShowEmpty] = useState(false);
  const selectedKey = selected.map(String).join("|");
  const [checked, setChecked] = useState<string[]>(() => selected.map(String));

  useEffect(() => {
    setChecked(selectedKey ? selectedKey.split("|") : []);
  }, [selectedKey]);

  const selectedSet = new Set(checked);
  const selectedCount = entries.filter((e) => selectedSet.has(String(e.id))).length;
  const lower = term.trim().toLowerCase();
  const emptyCount = entries.filter((e) => e.count === 0 && !selectedSet.has(String(e.id))).length;

  const visible = entries.filter((e) => {
    if (!showEmpty && e.count === 0 && !selectedSet.has(String(e.id))) return false;
    if (!lower) return true;
    const display = formatTermLabel(e.name, dict);
    return e.name.toLowerCase().includes(lower) || display.toLowerCase().includes(lower);
  });

  const searchable = entries.length > 8;

  return (
    <details className="group/filter border-b border-border py-1 last:border-b-0" open={open}>
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-3 text-left [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-sm font-medium text-charcoal transition-colors duration-150 group-hover/filter:text-burgundy">
            {label}
          </span>
          {selectedCount > 0 ? (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-burgundy-soft px-1.5 py-0.5 text-[11px] font-medium leading-none text-burgundy tabular-nums">
              {selectedCount}
            </span>
          ) : null}
        </span>
        <svg
          className="h-4 w-4 shrink-0 text-faint transition-transform duration-200 group-open/filter:rotate-180"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </summary>

      <div className="pb-4 pt-1" data-facet-group>
        {searchable ? (
          <>
            <label className="sr-only" htmlFor={`${uid}-search`}>
              {dict.catalogue.filter_group.replace(":label", label.toLowerCase())}
            </label>
            <input
              id={`${uid}-search`}
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={dict.catalogue.filter_placeholder.replace(":label", label.toLowerCase())}
              autoComplete="off"
              className="input mb-3 h-9 px-3 py-1.5 text-sm"
            />
          </>
        ) : null}
        <div className="space-y-1" data-facet-list>
          {visible.length > 0 ? (
            visible.map((entry) => {
              const id = String(entry.id);
              const isSelected = selectedSet.has(id);
              return (
                <label
                  key={id}
                  className="flex min-h-[2.25rem] cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] px-1.5 py-1.5 text-sm text-muted transition-colors hover:bg-burgundy-soft/40 hover:text-burgundy has-[:checked]:text-charcoal"
                >
                  <input
                    type="checkbox"
                    name={`${name}[]`}
                    value={entry.id}
                    checked={isSelected}
                    onChange={() => {
                      setChecked((prev) =>
                        prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
                      );
                    }}
                    className="checkbox mt-0.5"
                  />
                  <span className="min-w-0 flex-1 leading-snug">{formatTermLabel(entry.name, dict)}</span>
                  {entry.count > 0 ? (
                    <span className="ml-auto shrink-0 pt-0.5 text-caption tabular-nums text-faint">
                      {entry.count}
                    </span>
                  ) : null}
                </label>
              );
            })
          ) : (
            <p className="py-2 text-caption text-faint">
              {searchable && term.trim() ? dict.catalogue.no_matches : dict.catalogue.no_terms}
            </p>
          )}
        </div>
        {emptyCount > 0 ? (
          <button
            type="button"
            onClick={() => setShowEmpty((v) => !v)}
            className="mt-3 text-xs text-muted underline-offset-4 transition-colors hover:text-burgundy hover:underline"
            aria-expanded={showEmpty}
          >
            {showEmpty ? dict.catalogue.hide_empty : `${dict.catalogue.show_empty} (${emptyCount})`}
          </button>
        ) : null}
      </div>
    </details>
  );
}
