import type { Store, Item } from "./types";
import type { ItemFormOptions, ItemFormSelection } from "@/components/admin/ItemForm";

export function buildItemFormData(store: Store, item: Item | null): {
  options: ItemFormOptions;
  selected: ItemFormSelection;
  authorRoles: Record<number, string>;
} {
  const options: ItemFormOptions = {
    authors: store.authors.map((a) => ({ id: a.id, name: a.name })),
    series: store.series.map((a) => ({ id: a.id, name: a.name })),
    publishers: store.publishers.map((a) => ({ id: a.id, name: a.name })),
    cities: store.cities.map((a) => ({ id: a.id, name: a.name })),
    item_types: store.item_types.map((a) => ({ id: a.id, name: a.name })),
    physical_media: store.physical_media.map((a) => ({ id: a.id, name: a.name })),
    languages: store.languages.map((a) => ({ id: a.id, name: a.name })),
    topics: store.topics.map((a) => ({ id: a.id, name: a.name })),
    geographical_areas: store.geographical_areas.map((a) => ({ id: a.id, name: a.name })),
    keywords: store.keywords.map((a) => ({ id: a.id, name: a.name })),
  };
  const selected: ItemFormSelection = {
    authors: item?.authors.map((a) => a.id) ?? [],
    series: item?.series ?? [],
    languages: item?.languages ?? [],
    topics: item?.topics ?? [],
    geographical_areas: item?.geographical_areas ?? [],
    keywords: item?.keywords ?? [],
  };
  const authorRoles: Record<number, string> = {};
  for (const a of item?.authors ?? []) authorRoles[a.id] = a.role || "Author";
  return { options, selected, authorRoles };
}

export function blankItem(): Item {
  return {
    id: 0,
    title: "",
    subtitle: null,
    publication_year: null,
    publisher_id: null,
    publisher_city_id: null,
    shelf_class: null,
    item_type_id: null,
    physical_medium_id: null,
    description: null,
    notes: null,
    cover_image: null,
    availability_status: "available",
    is_featured: false,
    created_at: null,
    updated_at: null,
    authors: [],
    series: [],
    languages: [],
    topics: [],
    geographical_areas: [],
    keywords: [],
  };
}
