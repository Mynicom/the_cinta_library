import type {
  CatalogueFilters,
  FacetGroups,
  Item,
  NamedTerm,
  PaginationInfo,
  Store,
} from "./types";
import { FACET_ORDER } from "./registry";

export interface EnrichedItem extends Item {
  author_names: string;
  publisher: NamedTerm | null;
  resolvedCity: NamedTerm | null;
  itemType: NamedTerm | null;
  physicalMedium: NamedTerm | null;
  seriesList: NamedTerm[];
  languageList: NamedTerm[];
  topicList: NamedTerm[];
  geoList: NamedTerm[];
  keywordList: NamedTerm[];
}

function byId(terms: NamedTerm[], ids: number[] | number | null | undefined): NamedTerm[] {
  const idSet = new Set(Array.isArray(ids) ? ids.map(String) : ids != null ? [String(ids)] : []);
  return terms.filter((t) => idSet.has(String(t.id)));
}

function firstById(terms: NamedTerm[], id: number | null | undefined): NamedTerm | null {
  if (id == null) return null;
  return terms.find((t) => t.id === id) ?? null;
}

export function enrichItem(store: Store, item: Item): EnrichedItem {
  const authors = byId(store.authors, item.authors.map((a) => a.id));
  const publisher = firstById(store.publishers, item.publisher_id);
  const publisherCity = firstById(store.cities, publisher?.city_id);
  const resolvedCity = firstById(store.cities, item.publisher_city_id) ?? publisherCity;
  const itemType = firstById(store.item_types, item.item_type_id);
  const physicalMedium = firstById(store.physical_media, item.physical_medium_id);

  return {
    ...item,
    author_names: authors.map((a) => a.name).join("; "),
    publisher,
    resolvedCity,
    itemType,
    physicalMedium,
    seriesList: byId(store.series, item.series),
    languageList: byId(store.languages, item.languages),
    topicList: byId(store.topics, item.topics),
    geoList: byId(store.geographical_areas, item.geographical_areas),
    keywordList: byId(store.keywords, item.keywords),
  };
}

const FILTER_KEYS = [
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

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).filter((v) => v !== "" && v != null);
}

function toIntArray(values: string[]): number[] {
  return Array.from(
    new Set(
      values
        .map((v) => Number.parseInt(v, 10))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  );
}

/** Normalizes PHP-style `authors[]=1&authors[]=2` query keys into plain keys. */
export function normalizeParams(
  params: Record<string, string | string[] | undefined>
): Record<string, string | string[] | undefined> {
  const out: Record<string, string | string[] | undefined> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value == null) continue;
    const base = key.endsWith("[]") ? key.slice(0, -2) : key;
    const values = Array.isArray(value) ? value : [value];
    if (key.endsWith("[]")) {
      const prev = Array.isArray(out[base]) ? (out[base] as string[]) : [];
      out[base] = [...prev, ...values];
    } else {
      out[base] = Array.isArray(value) ? values : values[0];
    }
  }
  return out;
}

export function parseFilters(params: Record<string, string | string[] | undefined>): CatalogueFilters {
  params = normalizeParams(params);
  const qRaw = typeof params.q === "string" ? params.q : "";
  const sortRaw = typeof params.sort === "string" ? params.sort : "title";
  const sort: CatalogueFilters["sort"] =
    sortRaw === "author" || sortRaw === "year" || sortRaw === "title" ? sortRaw : "title";
  const view: CatalogueFilters["view"] = params.view === "list" ? "list" : "grid";

  const filters = {
    q: qRaw.trim(),
    sort,
    view,
    advanced: params.advanced === "1" || params.advanced === "true",
  } as CatalogueFilters;

  for (const key of FILTER_KEYS) {
    filters[key] = Array.from(new Set(toArray(params[key])));
  }

  return filters;
}

function like(haystack: string | number | null | undefined, needle: string): boolean {
  if (haystack == null) return false;
  return String(haystack).toLowerCase().includes(needle.toLowerCase());
}

export function buildFacetGroups(store: Store, items: Item[]): FacetGroups {
  const groups: FacetGroups = {};
  const relationMap: Record<string, (item: Item) => number[]> = {
    item_types: (i) => (i.item_type_id ? [i.item_type_id] : []),
    topics: (i) => i.topics,
    geo: (i) => i.geographical_areas,
    languages: (i) => i.languages,
    media: (i) => (i.physical_medium_id ? [i.physical_medium_id] : []),
    authors: (i) => i.authors.map((a) => a.id),
    series: (i) => i.series,
    publishers: (i) => (i.publisher_id ? [i.publisher_id] : []),
    keywords: (i) => i.keywords,
  };

  const vocabStoreKeys: Record<string, keyof Store> = {
    item_types: "item_types",
    topics: "topics",
    geo: "geographical_areas",
    languages: "languages",
    media: "physical_media",
    authors: "authors",
    series: "series",
    publishers: "publishers",
    keywords: "keywords",
  };

  for (const key of FACET_ORDER) {
    if (key in vocabStoreKeys) {
      const terms = store[vocabStoreKeys[key]] as NamedTerm[];
      const extract = relationMap[key];
      const counts = new Map<string, number>();
      for (const item of items) {
        for (const id of new Set(extract(item).map(String))) {
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
      }
      groups[key] = terms
        .map((term) => ({
          id: String(term.id),
          name: term.name,
          count: counts.get(String(term.id)) ?? 0,
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    } else if (key === "years") {
      const counts = new Map<string, number>();
      for (const item of items) {
        if (item.publication_year != null) {
          const k = String(item.publication_year);
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
      }
      groups[key] = Array.from(counts, ([id, count]) => ({ id, name: id, count })).sort(
        (a, b) => Number(b.id) - Number(a.id)
      );
    } else if (key === "shelf_classes") {
      const counts = new Map<string, number>();
      for (const item of items) {
        if (item.shelf_class) {
          counts.set(item.shelf_class, (counts.get(item.shelf_class) ?? 0) + 1);
        }
      }
      groups[key] = Array.from(counts, ([id, count]) => ({ id, name: id, count })).sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }
  }

  return groups;
}

export function filterItems(store: Store, filters: CatalogueFilters): Item[] {
  const enriched = store.items.map((item) => enrichItem(store, item));

  let matched = enriched;

  if (filters.q) {
    const terms = filters.q.split(/\s+/u).filter(Boolean);
    for (const term of terms) {
      const needle = term.toLowerCase();
      matched = matched.filter((item) => {
        const fields = [
          item.title,
          item.subtitle,
          item.description,
          item.notes,
          item.shelf_class,
          item.publication_year,
        ];
        if (fields.some((f) => like(f, needle))) return true;
        const relatedNames = [
          ...item.author_names.split("; "),
          ...item.seriesList.map((s) => s.name),
          ...item.topicList.map((t) => t.name),
          ...item.geoList.map((g) => g.name),
          ...item.languageList.map((l) => l.name),
          ...item.keywordList.map((k) => k.name),
          item.itemType?.name,
          item.physicalMedium?.name,
          item.publisher?.name,
          item.resolvedCity?.name,
        ];
        return relatedNames.some((name) => like(name, needle));
      });
    }
  }

  const relationFields: Record<string, (item: EnrichedItem) => string[]> = {
    authors: (i) => i.authors.map((a) => String(a.id)),
    series: (i) => i.series.map(String),
    topics: (i) => i.topics.map(String),
    geo: (i) => i.geographical_areas.map(String),
    languages: (i) => i.languages.map(String),
    item_types: (i) => (i.item_type_id ? [String(i.item_type_id)] : []),
    media: (i) => (i.physical_medium_id ? [String(i.physical_medium_id)] : []),
    keywords: (i) => i.keywords.map(String),
    publishers: (i) => (i.publisher_id ? [String(i.publisher_id)] : []),
    years: (i) => (i.publication_year != null ? [String(i.publication_year)] : []),
    shelf_classes: (i) => (i.shelf_class ? [i.shelf_class] : []),
  };

  for (const key of FILTER_KEYS) {
    const selected = filters[key];
    if (!selected.length) continue;
    const wanted = new Set(selected.map(String));
    matched = matched.filter((item) => relationFields[key](item).some((v) => wanted.has(v)));
  }

  if (filters.sort === "year") {
    matched.sort((a, b) => {
      const ay = a.publication_year ?? -Infinity;
      const by = b.publication_year ?? -Infinity;
      if (by !== ay) return by - ay;
      return a.title.localeCompare(b.title);
    });
  } else if (filters.sort === "author") {
    matched.sort((a, b) => {
      const aName = a.author_names ? a.author_names.split("; ")[0] : "";
      const bName = b.author_names ? b.author_names.split("; ")[0] : "";
      if (aName !== bName) return aName.localeCompare(bName);
      return a.title.localeCompare(b.title);
    });
  } else {
    matched.sort((a, b) => a.title.localeCompare(b.title));
  }

  return matched.map(({ id }) => store.items.find((i) => i.id === id)!);
}

export function paginate<T>(entries: T[], page: number, perPage = 12): { items: T[]; info: PaginationInfo } {
  const lastPage = Math.max(1, Math.ceil(entries.length / perPage));
  const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), lastPage);
  const start = (currentPage - 1) * perPage;
  const items = entries.slice(start, start + perPage);
  const total = entries.length;
  const pages: (number | "...")[] = [];

  if (lastPage <= 7) {
    for (let p = 1; p <= lastPage; p++) pages.push(p);
  } else {
    pages.push(1);
    const from = Math.max(2, currentPage - 1);
    const to = Math.min(lastPage - 1, currentPage + 1);
    if (from > 2) pages.push("...");
    for (let p = from; p <= to; p++) pages.push(p);
    if (to < lastPage - 1) pages.push("...");
    pages.push(lastPage);
  }

  return {
    items,
    info: {
      currentPage,
      lastPage,
      perPage,
      total,
      from: total === 0 ? 0 : start + 1,
      to: start + items.length,
      pages,
    },
  };
}

export function buildQueryString(
  filters: Partial<CatalogueFilters> | Record<string, string | string[] | boolean | undefined>,
  overrides: Record<string, string | string[] | undefined> = {}
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...overrides })) {
    if (value == null || value === "" || value === false) continue;
    if (Array.isArray(value)) {
      for (const item of value) if (item !== "") params.append(`${key}[]`, item);
    } else {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `/catalogue?${qs}` : "/catalogue";
}

export function homeSelections(store: Store): { recent: EnrichedItem[]; selected: EnrichedItem[] } {
  const enriched = store.items.map((item) => enrichItem(store, item));
  const recent = [...enriched]
    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "") || b.id - a.id)
    .slice(0, 8);
  const recentIds = new Set(recent.map((i) => i.id));
  let featured = enriched.filter((i) => i.is_featured).sort((a, b) => a.title.localeCompare(b.title));
  if (featured.length === 0) featured = [...enriched].sort((a, b) => a.title.localeCompare(b.title)).slice(0, 4);
  const selected = featured.filter((i) => !recentIds.has(i.id)).slice(0, 4);
  return { recent, selected };
}

export function findItem(store: Store, id: number): EnrichedItem | null {
  const item = store.items.find((i) => i.id === id);
  return item ? enrichItem(store, item) : null;
}

export function relatedItems(store: Store, item: EnrichedItem): EnrichedItem[] {
  if (!item.topics.length) return [];
  const topicIds = new Set(item.topics);
  return store.items
    .filter((candidate) => candidate.id !== item.id && candidate.topics.some((t) => topicIds.has(t)))
    .map((candidate) => enrichItem(store, candidate))
    .sort((a, b) => a.title.localeCompare(b.title))
    .slice(0, 4);
}

export function browseEntries(
  store: Store,
  storeKey: keyof Store,
  q: string
): Array<NamedTerm & { items_count: number }> {
  const terms = (store[storeKey] as NamedTerm[]) ?? [];
  const needle = q.trim().toLowerCase();
  const counts = new Map<string, number>();
  const extract = (item: Item): number[] => {
    switch (storeKey) {
      case "authors":
        return item.authors.map((a) => a.id);
      case "series":
        return item.series;
      case "topics":
        return item.topics;
      case "geographical_areas":
        return item.geographical_areas;
      case "languages":
        return item.languages;
      case "item_types":
        return item.item_type_id ? [item.item_type_id] : [];
      case "physical_media":
        return item.physical_medium_id ? [item.physical_medium_id] : [];
      default:
        return [];
    }
  };
  for (const item of store.items) {
    for (const id of new Set(extract(item))) counts.set(String(id), (counts.get(String(id)) ?? 0) + 1);
  }
  return terms
    .filter((term) => !needle || term.name.toLowerCase().includes(needle))
    .map((term) => ({ ...term, items_count: counts.get(String(term.id)) ?? 0 }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function activeFilterCount(filters: CatalogueFilters): number {
  return FILTER_KEYS.reduce((sum, key) => sum + filters[key].length, 0);
}
