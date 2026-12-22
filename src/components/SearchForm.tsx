"use client";

import { useEffect, useState } from "react";
import type { Translations } from "@/lib/i18n";

/**
 * Shared search control for the public site.
 * `global` submits to the catalogue; `local` filters the current browse list.
 */
export function SearchForm({
  variant,
  action,
  q = "",
  dict,
  inputId,
  hiddenFields = {},
  className = "",
}: {
  variant: "global" | "local";
  action: string;
  q?: string;
  dict: Translations;
  inputId: string;
  hiddenFields?: Record<string, string | string[] | undefined>;
  className?: string;
}) {
  const [term, setTerm] = useState(q);
  useEffect(() => setTerm(q), [q]);

  const isGlobal = variant === "global";
  const label = isGlobal ? dict.catalogue.search_label : dict.browse.search_list;
  const placeholder = isGlobal
    ? dict.catalogue.search_placeholder
    : dict.browse.search_placeholder;
  const buttonLabel = isGlobal ? dict.home.search_button : dict.common.search;
  const ariaLabel = isGlobal ? dict.nav.search_catalogue : dict.browse.search_list;

  return (
    <form
      action={action}
      method="GET"
      role="search"
      aria-label={ariaLabel}
      className={className}
    >
      {Object.entries(hiddenFields).map(([key, value]) => {
        if (value == null || value === "") return null;
        if (Array.isArray(value)) {
          return value.map((item, idx) => (
            <input
              key={`${key}-${idx}`}
              type="hidden"
              name={`${key}[]`}
              value={String(item)}
            />
          ));
        }
        return <input key={key} type="hidden" name={key} value={String(value)} />;
      })}

      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="search-shell min-w-0 flex-1">
          <span className="search-icon" aria-hidden="true">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          <input
            id={inputId}
            type="search"
            name="q"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            autoComplete="off"
            placeholder={placeholder}
            className="input-lg"
          />
        </div>
        <button type="submit" className="btn shrink-0 border-burgundy bg-burgundy text-white hover:border-burgundy-dark hover:bg-burgundy-dark sm:px-7" aria-label={ariaLabel}>
          {buttonLabel}
        </button>
      </div>
    </form>
  );
}
