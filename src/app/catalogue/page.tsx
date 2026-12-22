import type { Metadata } from "next";
import { getUi } from "@/lib/locale";
import { readStore } from "@/lib/db";
import {
  buildFacetGroups,
  enrichItem,
  filterItems,
  paginate,
  parseFilters,
  normalizeParams,
} from "@/lib/catalogue";
import { PublicLayout } from "@/components/PublicLayout";
import { CatalogueClient } from "@/components/CatalogueClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Catalogue" };

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = normalizeParams(await searchParams);
  const filters = parseFilters(raw);
  const page = Number.parseInt(typeof raw.page === "string" ? raw.page : "1", 10);
  const [{ dict }, store] = await Promise.all([getUi(), readStore()]);

  const matched = filterItems(store, filters);
  const facetGroups = buildFacetGroups(store, store.items);
  const { items, info } = paginate(matched, Number.isInteger(page) ? page : 1, 12);
  const enriched = items.map((item) => enrichItem(store, item));

  return (
    <PublicLayout pathname="/catalogue">
      <CatalogueClient
        dict={dict}
        filters={filters}
        facetGroups={facetGroups}
        viewMode={filters.view}
        total={matched.length}
        items={enriched}
        pagination={info}
        query={raw}
      />
    </PublicLayout>
  );
}
