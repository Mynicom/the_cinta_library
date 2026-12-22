import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicLayout } from "@/components/PublicLayout";
import { PageHeader } from "@/components/PageHeader";
import { SearchForm } from "@/components/SearchForm";
import { BrowseTermList } from "@/components/BrowseTermList";
import { getUi } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { readStore } from "@/lib/db";
import { catalogueHref } from "@/lib/paths";
import type { Item } from "@/lib/types";

const TYPES = ["authors", "series", "publishers", "topics", "geography", "languages", "item-types", "physical-media"] as const;
type BrowseType = (typeof TYPES)[number];

const META: Record<BrowseType, { titleKey: string; labelKey: string; table: string; key: string }> = {
  authors: { titleKey: "browse.authors.title", labelKey: "catalogue.filter_labels.authors", table: "authors", key: "authors" },
  series: { titleKey: "browse.series.title", labelKey: "catalogue.filter_labels.series", table: "series", key: "series" },
  publishers: { titleKey: "browse.publishers.title", labelKey: "catalogue.filter_labels.publishers", table: "publishers", key: "publishers" },
  topics: { titleKey: "browse.topics.title", labelKey: "catalogue.filter_labels.topics", table: "topics", key: "topics" },
  geography: { titleKey: "browse.geo.title", labelKey: "catalogue.filter_labels.geo", table: "geographical_areas", key: "geo" },
  languages: { titleKey: "browse.languages.title", labelKey: "catalogue.filter_labels.languages", table: "languages", key: "languages" },
  "item-types": { titleKey: "browse.item_types.title", labelKey: "catalogue.filter_labels.item_types", table: "item_types", key: "item_types" },
  "physical-media": { titleKey: "browse.media.title", labelKey: "catalogue.filter_labels.media", table: "physical_media", key: "media" },
};

const EXTRACT: Record<string, (item: Item) => number[]> = {
  authors: (i) => i.authors.map((a) => a.id),
  series: (i) => i.series,
  publishers: (i) => (i.publisher_id ? [i.publisher_id] : []),
  topics: (i) => i.topics,
  geo: (i) => i.geographical_areas,
  languages: (i) => i.languages,
  item_types: (i) => (i.item_type_id ? [i.item_type_id] : []),
  media: (i) => (i.physical_medium_id ? [i.physical_medium_id] : []),
};

function countBy(items: Item[], key: string): Map<number, number> {
  const extract = EXTRACT[key];
  const counts = new Map<number, number>();
  if (!extract) return counts;
  for (const item of items) {
    for (const id of new Set(extract(item))) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  const meta = META[type as BrowseType];
  if (!meta) return {};
  const { dict } = await getUi();
  return { title: t(dict, meta.titleKey) };
}

export default async function BrowsePage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { type } = await params;
  if (!TYPES.includes(type as BrowseType)) notFound();
  const meta = META[type as BrowseType];
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const { dict } = await getUi();
  const store = await readStore();

  const terms = (store[meta.table as keyof typeof store] as Array<{ id: number; name: string }>)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  const counts = countBy(store.items, meta.key);
  const filtered = terms.filter((term) => !q || term.name.toLowerCase().includes(q.toLowerCase()));
  const basePath = `/browse/${type}`;

  return (
    <PublicLayout pathname={basePath}>
      <section className="container-site pt-10 pb-14 md:pt-14 md:pb-20">
        <div>
          <PageHeader
            eyebrow={dict.browse.eyebrow}
            title={t(dict, meta.titleKey)}
          />

          <div className="mt-8 border-b border-border pb-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <SearchForm
                variant="local"
                action={basePath}
                q={q}
                dict={dict}
                inputId="browse-q"
                className="w-full max-w-2xl"
              />
              <p className="shrink-0 text-sm tabular-nums text-muted lg:pb-3">
                {t(dict, "browse.count", { count: filtered.length, label: t(dict, meta.labelKey) })}
              </p>
            </div>
            {q ? (
              <p className="mt-3 text-sm">
                <Link href={basePath} className="text-muted underline-offset-4 transition-colors hover:text-burgundy hover:underline">
                  {dict.common.clear_search}
                </Link>
              </p>
            ) : null}
          </div>

          <div className="pt-2">
            <BrowseTermList
              terms={filtered.map((term) => ({
                id: term.id,
                name: term.name,
                count: counts.get(term.id) ?? 0,
                href: catalogueHref({ [meta.key]: String(term.id) }),
              }))}
              dict={dict}
              emptyLabel={q ? dict.browse.no_matches : dict.browse.no_entries}
              layout={type === "topics" ? "grid" : "list"}
            />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
