export type Locale = "en" | "id" | "fr";

export interface NamedTerm {
  id: number;
  name: string;
  parent_id?: number | null;
  city_id?: number | null;
  country?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}

export interface City extends NamedTerm {
  country: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
}

export interface Publisher extends NamedTerm {
  city_id: number | null;
}

export interface AuthorContributor {
  id: number;
  role: string;
}

export interface Item {
  id: number;
  title: string;
  subtitle: string | null;
  publication_year: number | null;
  publisher_id: number | null;
  publisher_city_id: number | null;
  shelf_class: string | null;
  item_type_id: number | null;
  physical_medium_id: number | null;
  description: string | null;
  notes: string | null;
  cover_image: string | null;
  availability_status: "available" | "on_loan" | "restricted" | "demo";
  is_featured: boolean;
  created_at: string | null;
  updated_at: string | null;
  authors: AuthorContributor[];
  series: number[];
  languages: number[];
  topics: number[];
  geographical_areas: number[];
  keywords: number[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  is_admin: boolean;
}

export interface Store {
  cities: City[];
  publishers: Publisher[];
  authors: NamedTerm[];
  series: NamedTerm[];
  languages: NamedTerm[];
  item_types: NamedTerm[];
  physical_media: NamedTerm[];
  topics: NamedTerm[];
  geographical_areas: NamedTerm[];
  keywords: NamedTerm[];
  items: Item[];
  users: User[];
  next_ids: Record<string, number>;
}

export type VocabType =
  | "authors"
  | "series"
  | "languages"
  | "item-types"
  | "physical-media"
  | "topics"
  | "geographical-areas"
  | "keywords"
  | "publishers"
  | "cities";

export interface FacetEntry {
  id: string;
  name: string;
  count: number;
}

export type FacetGroups = Record<string, FacetEntry[]>;

export type CatalogueFilters = {
  q: string;
  sort: "title" | "author" | "year";
  view: "grid" | "list";
  advanced: boolean;
  authors: string[];
  series: string[];
  topics: string[];
  geo: string[];
  languages: string[];
  item_types: string[];
  media: string[];
  keywords: string[];
  publishers: string[];
  years: string[];
  shelf_classes: string[];
};

export interface PaginationInfo {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
  from: number;
  to: number;
  pages: (number | "...")[];
}
