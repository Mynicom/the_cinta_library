import type { Item, Store } from "./types";
import { AVAILABILITY_STATUSES, CONTRIBUTOR_ROLES } from "./registry";
import { boolValue, intList, nullableInt, nullableStr, str } from "./form";

export interface ItemInput {
  errors: string[];
  data: Omit<Item, "id" | "cover_image" | "created_at" | "updated_at">;
  coverFile: FormDataEntryValue | null;
  removeCover: boolean;
}

export function parseItemInput(fd: FormData, store: Store): ItemInput {
  const errors: string[] = [];
  const title = str(fd, "title");
  if (!title) errors.push("The title field is required.");
  else if (title.length > 255) errors.push("The title must not exceed 255 characters.");

  const subtitle = nullableStr(fd, "subtitle");
  if (subtitle && subtitle.length > 255) errors.push("The subtitle must not exceed 255 characters.");

  const year = nullableInt(fd, "publication_year");
  const maxYear = new Date().getFullYear() + 1;
  if (Number.isNaN(year) || (year !== null && (year < 1000 || year > maxYear))) {
    errors.push(`The publication year must be between 1000 and ${maxYear}.`);
  }

  const shelfClass = nullableStr(fd, "shelf_class");
  if (shelfClass && shelfClass.length > 64) errors.push("The shelf class must not exceed 64 characters.");

  const availability = str(fd, "availability_status");
  if (!availability || !(availability in AVAILABILITY_STATUSES)) {
    errors.push("The availability status is required.");
  }

  const exists = (rows: { id: number }[], id: number | null) =>
    id === null || rows.some((row) => row.id === id);

  const publisherId = nullableInt(fd, "publisher_id");
  const cityId = nullableInt(fd, "publisher_city_id");
  const itemTypeId = nullableInt(fd, "item_type_id");
  const mediumId = nullableInt(fd, "physical_medium_id");

  if (Number.isNaN(publisherId) || !exists(store.publishers, publisherId)) errors.push("Invalid publisher.");
  if (Number.isNaN(cityId) || !exists(store.cities, cityId)) errors.push("Invalid city.");
  if (Number.isNaN(itemTypeId) || !exists(store.item_types, itemTypeId)) errors.push("Invalid item type.");
  if (Number.isNaN(mediumId) || !exists(store.physical_media, mediumId)) errors.push("Invalid physical medium.");

  const authors = intList(fd, "authors");
  const series = intList(fd, "series");
  const languages = intList(fd, "languages");
  const topics = intList(fd, "topics");
  const geographicalAreas = intList(fd, "geographical_areas");
  const keywords = intList(fd, "keywords");

  const validIds = (rows: { id: number }[], ids: number[]) =>
    ids.every((id) => rows.some((row) => row.id === id));

  if (!validIds(store.authors, authors)) errors.push("Invalid contributor selected.");
  if (!validIds(store.series, series)) errors.push("Invalid series selected.");
  if (!validIds(store.languages, languages)) errors.push("Invalid language selected.");
  if (!validIds(store.topics, topics)) errors.push("Invalid topic selected.");
  if (!validIds(store.geographical_areas, geographicalAreas)) errors.push("Invalid geographical area selected.");
  if (!validIds(store.keywords, keywords)) errors.push("Invalid keyword selected.");

  const authorRoles: Record<string, string> = {};
  for (const [key, value] of fd.entries()) {
    const match = /^author_roles\[(\d+)\]$/.exec(key);
    if (match && typeof value === "string") authorRoles[match[1]] = value;
  }

  const authorContributors = authors.map((id) => ({
    id,
    role: CONTRIBUTOR_ROLES.includes(authorRoles[String(id)])
      ? authorRoles[String(id)]
      : "Author",
  }));

  const coverFile = fd.get("cover_image");
  if (coverFile instanceof File && coverFile.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(coverFile.type)) {
      errors.push("The cover image must be a JPG, PNG or WebP file.");
    } else if (coverFile.size > 5120 * 1024) {
      errors.push("The cover image must not be larger than 5 MB.");
    }
  }

  return {
    errors,
    data: {
      title,
      subtitle,
      publication_year: Number.isNaN(year) ? null : year,
      publisher_id: Number.isNaN(publisherId) ? null : publisherId,
      publisher_city_id: Number.isNaN(cityId) ? null : cityId,
      shelf_class: shelfClass,
      item_type_id: Number.isNaN(itemTypeId) ? null : itemTypeId,
      physical_medium_id: Number.isNaN(mediumId) ? null : mediumId,
      description: nullableStr(fd, "description"),
      notes: nullableStr(fd, "notes"),
      availability_status: availability as Item["availability_status"],
      is_featured: boolValue(fd, "is_featured"),
      authors: authorContributors,
      series,
      languages,
      topics,
      geographical_areas: geographicalAreas,
      keywords,
    },
    coverFile,
    removeCover: boolValue(fd, "remove_cover"),
  };
}
