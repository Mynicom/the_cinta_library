import type { Store, VocabType } from "./types";

export const VOCABULARY_TYPES: Record<
  VocabType,
  { label: string; singular: string; fields: string[]; storeKey: keyof Store; usage: string }
> = {
  authors: {
    label: "Authors",
    singular: "Author",
    fields: ["name"],
    storeKey: "authors",
    usage: "many_to_many",
  },
  series: {
    label: "Series",
    singular: "Series",
    fields: ["name"],
    storeKey: "series",
    usage: "many_to_many",
  },
  languages: {
    label: "Languages",
    singular: "Language",
    fields: ["name"],
    storeKey: "languages",
    usage: "many_to_many",
  },
  "item-types": {
    label: "Item Types",
    singular: "Item Type",
    fields: ["name"],
    storeKey: "item_types",
    usage: "items_has_many",
  },
  "physical-media": {
    label: "Physical Media",
    singular: "Physical Medium",
    fields: ["name"],
    storeKey: "physical_media",
    usage: "items_has_many",
  },
  topics: {
    label: "Topics",
    singular: "Topic",
    fields: ["name"],
    storeKey: "topics",
    usage: "many_to_many",
  },
  "geographical-areas": {
    label: "Geographical Areas",
    singular: "Geographical Area",
    fields: ["name", "parent_id"],
    storeKey: "geographical_areas",
    usage: "many_to_many_and_children",
  },
  keywords: {
    label: "Keywords",
    singular: "Keyword",
    fields: ["name"],
    storeKey: "keywords",
    usage: "many_to_many",
  },
  publishers: {
    label: "Publishers",
    singular: "Publisher",
    fields: ["name", "city_id"],
    storeKey: "publishers",
    usage: "items_has_many",
  },
  cities: {
    label: "Cities",
    singular: "City",
    fields: ["name", "country", "latitude", "longitude"],
    storeKey: "cities",
    usage: "publishers_has_many",
  },
};

export const BROWSE_TYPES: Record<
  string,
  { titleKey: string; descriptionKey: string; filterKey: string; storeKey: string }
> = {
  authors: {
    titleKey: "browse.authors.title",
    descriptionKey: "browse.authors.description",
    filterKey: "authors",
    storeKey: "authors",
  },
  series: {
    titleKey: "browse.series.title",
    descriptionKey: "browse.series.description",
    filterKey: "series",
    storeKey: "series",
  },
  topics: {
    titleKey: "browse.topics.title",
    descriptionKey: "browse.topics.description",
    filterKey: "topics",
    storeKey: "topics",
  },
  geography: {
    titleKey: "browse.geo.title",
    descriptionKey: "browse.geo.description",
    filterKey: "geo",
    storeKey: "geographical_areas",
  },
  languages: {
    titleKey: "browse.languages.title",
    descriptionKey: "browse.languages.description",
    filterKey: "languages",
    storeKey: "languages",
  },
  "item-types": {
    titleKey: "browse.item_types.title",
    descriptionKey: "browse.item_types.description",
    filterKey: "item_types",
    storeKey: "item_types",
  },
  "physical-media": {
    titleKey: "browse.media.title",
    descriptionKey: "browse.media.description",
    filterKey: "media",
    storeKey: "physical_media",
  },
};

export const CONTRIBUTOR_ROLES = [
  "Author",
  "Writer",
  "Editor",
  "Compiler",
  "Illustrator",
  "Photographer",
  "Translator",
  "Narrator",
  "Composer",
  "Performer",
];

export const AVAILABILITY_STATUSES: Record<string, string> = {
  available: "Available",
  on_loan: "On loan",
  restricted: "Restricted",
  demo: "Demo record",
};

export const FACET_ORDER = [
  "item_types",
  "topics",
  "geo",
  "languages",
  "media",
  "authors",
  "series",
  "publishers",
  "keywords",
  "years",
  "shelf_classes",
] as const;

