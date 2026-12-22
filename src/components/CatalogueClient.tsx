"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Translations } from "@/lib/i18n";
import { choice } from "@/lib/i18n";
import type { CatalogueFilters, FacetGroups, PaginationInfo } from "@/lib/types";
import type { EnrichedItem } from "@/lib/catalogue";
import { FACET_ORDER } from "@/lib/registry";
import { catalogueHref } from "@/lib/paths";
import { FilterGroup } from "./FilterGroup";
import { ItemCard, ItemRow } from "./Cover";
import { Pagination } from "./Pagination";
import { SearchForm } from "./SearchForm";
import { formatTermLabel } from "@/lib/format";

const ARRAY_KEYS = [
  "authors",
  "series",
  "topics",
  "geo",
  "languages",
  "item_types",
  "media",
  "keywords",
  "publishers",
  "years",
  "shelf_classes",
] as const;

export function CatalogueClient({
  dict,
  filters,
  facetGroups,
  viewMode,
  total,
  items,
  pagination,
  query,
}: {
  dict: Translations;
  filters: CatalogueFilters;
  facetGroups: FacetGroups;
  viewMode: "grid" | "list";
  total: number;
  items: EnrichedItem[];
  pagination: PaginationInfo;
  query: Record<string, string | string[] | undefined>;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => {
      const isDesktop = window.innerWidth >= 1024;
      setDesktop(isDesktop);
      if (isDesktop) setDrawerOpen(false);
    };
    sync();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", sync);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", drawerOpen && window.innerWidth < 1024);
    return () => document.body.classList.remove("overflow-hidden");
  }, [drawerOpen]);

  const baseQuery: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(query)) {
    if (key === "page" || value == null || value === "") continue;
    if (Array.isArray(value) && value.length) baseQuery[key] = value;
    else if (typeof value === "string") baseQuery[key] = value;
  }

  const termNames: Record<string, Record<string, string>> = {};
  for (const key of FACET_ORDER) {
    termNames[key] = {};
    for (const entry of facetGroups[key] ?? []) termNames[key][String(entry.id)] = entry.name;
  }

  const activeFilterCount = ARRAY_KEYS.reduce((sum, key) => sum + filters[key].length, 0);
  const hasActiveFilters = Boolean(filters.q) || activeFilterCount > 0;
  const resetHref = catalogueHref({
    q: filters.q,
    sort: filters.sort,
    view: viewMode,
    advanced: filters.advanced ? "1" : undefined,
  });
  const clearAllHref = catalogueHref({ view: viewMode });

  const removeFilterHref = (key: string, value: string) => {
    const next: Record<string, string | string[]> = { ...baseQuery };
    const current = next[key];
    if (Array.isArray(current)) {
      const remaining = current.filter((v) => String(v) !== value);
      if (remaining.length) next[key] = remaining;
      else delete next[key];
    } else {
      delete next[key];
    }
    return catalogueHref(next);
  };

  const removeSearchHref = catalogueHref(
    Object.fromEntries(Object.entries(baseQuery).filter(([key]) => key !== "q"))
  );

  return (
    <>
      <section className="container-site pt-12 md:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
          {dict.catalogue.eyebrow}
        </p>
        <h1 className="page-heading mt-3">{dict.catalogue.title}</h1>
        <p className="mt-4 max-w-2xl text-body-lg leading-relaxed text-muted">
          {dict.catalogue.lead}
        </p>

        <SearchForm
          variant="global"
          action="/catalogue"
          q={filters.q}
          dict={dict}
          inputId="catalogue-search"
          hiddenFields={{
            ...Object.fromEntries(ARRAY_KEYS.map((key) => [key, filters[key]])),
            sort: filters.sort,
            view: viewMode,
            advanced: filters.advanced ? "1" : undefined,
          }}
          className="mt-8 max-w-3xl"
        />
      </section>

      <section className="container-site pt-10 md:pt-14">
        <div className="toolbar-bar border-b border-border pb-5">
          <p className="text-sm text-muted" aria-live="polite">
            <strong className="font-medium text-charcoal tabular-nums">{total}</strong>{" "}
            {choice(dict, "common.records", total)}
            {filters.q ? (
              <>
                {" "}
                {dict.catalogue.for_query} <span className="text-charcoal">"{filters.q}"</span>
              </>
            ) : null}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-border bg-paper px-3 py-2 text-sm font-medium text-charcoal transition-[color,border-color] duration-150 hover:border-burgundy hover:text-burgundy lg:hidden"
              aria-controls="catalogue-filters"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{dict.common.filters}</span>
              {activeFilterCount > 0 ? (
                <span
                  className="inline-flex min-w-5 items-center justify-center rounded-full bg-burgundy px-1.5 py-0.5 text-[11px] font-medium leading-none text-white tabular-nums"
                  data-filter-count
                >
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <form action="/catalogue" method="GET" className="flex items-center gap-2">
              {ARRAY_KEYS.map((key) =>
                filters[key].map((value) => (
                  <input key={`${key}-${value}`} type="hidden" name={`${key}[]`} value={value} />
                ))
              )}
              {Object.entries(baseQuery).map(([key, value]) =>
                key === "sort" || key === "view" || ARRAY_KEYS.includes(key as (typeof ARRAY_KEYS)[number]) ? null : (
                  <input key={key} type="hidden" name={key} value={String(value)} />
                )
              )}
              <input type="hidden" name="view" value={viewMode} />
              {filters.advanced ? <input type="hidden" name="advanced" value="1" /> : null}
              <label className="text-muted" htmlFor="sort">
                {dict.catalogue.sort}
              </label>
              <select
                key={filters.sort}
                id="sort"
                name="sort"
                defaultValue={filters.sort}
                onChange={(e) => e.currentTarget.form?.submit()}
                className="select w-auto py-2 text-sm"
              >
                <option value="title">{dict.catalogue.sort_title}</option>
                <option value="author">{dict.catalogue.sort_author}</option>
                <option value="year">{dict.catalogue.sort_year}</option>
              </select>
              <button type="submit" className="sr-only">
                {dict.common.apply_filters}
              </button>
            </form>

            <div className="segmented" role="group" aria-label={dict.catalogue.layout}>
              {(["list", "grid"] as const).map((mode) => {
                const label = mode === "list" ? dict.catalogue.list : dict.catalogue.grid;
                const active = viewMode === mode;
                return (
                  <Link
                    key={mode}
                    href={catalogueHref({ ...baseQuery, view: mode })}
                    aria-current={active ? "true" : undefined}
                    className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                      active ? "bg-charcoal text-white shadow-sm" : "text-muted hover:text-burgundy"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-border py-4">
            <span className="mr-1 text-sm text-muted">{dict.catalogue.active_filters}</span>
            {ARRAY_KEYS.flatMap((key) =>
              filters[key].map((value) => {
                const rawName = termNames[key]?.[String(value)] ?? value;
                const chipName = formatTermLabel(rawName, dict);
                return (
                  <Link
                    key={`${key}-${value}`}
                    href={removeFilterHref(key, value)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-paper px-3 py-1 text-sm text-charcoal hover:border-burgundy hover:text-burgundy"
                    aria-label={dict.catalogue.remove_filter.replace(":name", chipName)}
                  >
                    <span>{chipName}</span>
                    <svg className="h-3.5 w-3.5 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </Link>
                );
              })
            )}
            {filters.q ? (
              <Link
                href={removeSearchHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-paper px-3 py-1 text-sm text-charcoal hover:border-burgundy hover:text-burgundy"
                aria-label={dict.catalogue.remove_search}
              >
                <span>{dict.catalogue.search_filter.replace(":query", filters.q)}</span>
                <svg className="h-3.5 w-3.5 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </Link>
            ) : null}
            <Link href={clearAllHref} className="ml-1 text-sm text-burgundy underline-offset-4 hover:underline">
              {dict.common.clear_all}
            </Link>
          </div>
        ) : null}

        <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div
            id="catalogue-filters"
            aria-hidden={desktop === null ? undefined : desktop ? false : !drawerOpen}
            className={`fixed inset-y-0 right-0 z-50 w-full max-w-[22rem] overflow-hidden border-l border-border bg-paper lg:static lg:z-auto lg:block lg:max-w-none lg:overflow-visible lg:border-0 lg:bg-transparent ${
              drawerOpen ? "is-open" : ""
            }`}
          >
            <form
              action="/catalogue"
              method="GET"
              id="catalogue-filter-form"
              className="filter-sidebar flex h-full min-h-0 flex-col lg:h-auto"
            >
              <input type="hidden" name="q" value={filters.q} />
              <input type="hidden" name="sort" value={filters.sort} />
              <input type="hidden" name="view" value={viewMode} />
              {filters.advanced ? <input type="hidden" name="advanced" value="1" /> : null}

              <div className="relative border-b border-border bg-paper px-5 py-5 text-center lg:bg-transparent lg:px-0 lg:pb-5 lg:pt-1">
                <h2 className="font-display text-xl font-normal text-charcoal">
                  {dict.common.filters}
                </h2>
                <p className="mt-1 text-xs text-muted lg:hidden">{dict.catalogue.filters_help}</p>

                <div className="absolute right-5 top-1/2 flex -translate-y-1/2 items-center gap-3 lg:right-0">
                  {activeFilterCount > 0 ? (
                    <Link href={resetHref} className="text-sm text-burgundy hover:underline">
                      {dict.common.reset}
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-border text-muted transition-colors duration-150 hover:text-charcoal lg:hidden"
                    aria-label={dict.common.close_filters}
                  >
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="filter-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-5 lg:px-0 lg:pr-2">
                {FACET_ORDER.map((key, index) => (
                  <FilterGroup
                    key={key}
                    label={dict.catalogue.filter_labels[key]}
                    name={key}
                    entries={facetGroups[key] ?? []}
                    selected={filters[key]}
                    open={
                      filters[key].length > 0 ||
                      filters.advanced ||
                      (index === 0 && activeFilterCount === 0)
                    }
                    dict={dict}
                  />
                ))}
              </div>

              <div className="sticky bottom-0 mt-auto border-t border-border bg-paper px-5 py-4 pt-3 lg:px-0 lg:pb-1">
                <div className="flex items-center gap-3">
                  <button type="submit" className="btn btn-primary flex-1">
                    {dict.common.apply_filters}
                  </button>
                  <Link href={resetHref} className="btn btn-secondary flex-1 text-center">
                    {dict.common.clear}
                  </Link>
                </div>
                {activeFilterCount > 0 ? (
                  <p className="mt-3 text-center text-xs text-muted">
                    {choice(dict, "common.filters_active", activeFilterCount, {
                      count: activeFilterCount,
                    })}
                  </p>
                ) : null}
              </div>
            </form>
          </div>

          <div className="min-w-0 pt-2 lg:pt-0">
            {items.length > 0 ? (
              <>
                {viewMode === "grid" ? (
                  <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                      <div key={item.id} className="min-w-0 w-full">
                        <ItemCard item={item} dict={dict} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-t border-border">
                    {items.map((item) => (
                      <ItemRow key={item.id} item={item} dict={dict} />
                    ))}
                  </div>
                )}
                <Pagination info={pagination} basePath="/catalogue" query={query} dict={dict} />
              </>
            ) : (
              <div className="empty-state rounded-[var(--radius-md)] border border-border bg-paper/60 px-6 py-14">
                <p className="font-display text-xl text-charcoal">{dict.catalogue.no_results}</p>
                <p className="mt-2 text-sm text-muted">{dict.catalogue.no_results_help}</p>
                <Link href="/catalogue" className="btn btn-secondary mt-6">
                  {dict.catalogue.clear_search_filters}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div
        className={`filter-backdrop pointer-events-none fixed inset-0 z-40 bg-charcoal/30 lg:hidden ${
          drawerOpen ? "is-open" : ""
        }`}
        data-filter-backdrop
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />
    </>
  );
}
