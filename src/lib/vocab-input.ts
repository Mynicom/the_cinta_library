import type { NamedTerm, Store, VocabType } from "./types";
import { VOCABULARY_TYPES } from "./registry";
import { nullableInt, nullableStr, str } from "./form";

export function parseVocabInput(
  fd: FormData,
  store: Store,
  type: VocabType,
  editingId: number | null
): { errors: string[]; fields: Partial<NamedTerm> } {
  const config = VOCABULARY_TYPES[type];
  const rows = store[config.storeKey] as NamedTerm[];
  const errors: string[] = [];
  const fields: Partial<NamedTerm> = {};

  const name = str(fd, "name");
  if (!name) errors.push("The name field is required.");
  else if (name.length > 255) errors.push("The name must not exceed 255 characters.");
  else if (rows.some((r) => r.name.toLowerCase() === name.toLowerCase() && r.id !== editingId)) {
    errors.push("The name has already been taken.");
  }
  fields.name = name;

  if (config.fields.includes("parent_id")) {
    const parentId = nullableInt(fd, "parent_id");
    if (Number.isNaN(parentId)) errors.push("The parent geographical area is invalid.");
    else if (parentId !== null && !store.geographical_areas.some((a) => a.id === parentId)) {
      errors.push("The selected parent geographical area does not exist.");
    } else if (parentId !== null && parentId === editingId) {
      errors.push("An area cannot be its own parent.");
    } else fields.parent_id = parentId;
  }

  if (config.fields.includes("city_id")) {
    const cityId = nullableInt(fd, "city_id");
    if (Number.isNaN(cityId) || (cityId !== null && !store.cities.some((c) => c.id === cityId))) {
      errors.push("The selected city does not exist.");
    } else fields.city_id = cityId;
  }

  if (config.fields.includes("country")) {
    const country = nullableStr(fd, "country");
    if (country && country.length > 100) errors.push("The country must not exceed 100 characters.");
    else fields.country = country;
  }

  if (config.fields.includes("latitude")) {
    const latRaw = str(fd, "latitude");
    const lat = latRaw === "" ? null : Number(latRaw);
    if (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) {
      errors.push("The latitude must be between -90 and 90.");
    } else (fields as Record<string, unknown>).latitude = lat;
  }

  if (config.fields.includes("longitude")) {
    const lonRaw = str(fd, "longitude");
    const lon = lonRaw === "" ? null : Number(lonRaw);
    if (lon !== null && (!Number.isFinite(lon) || lon < -180 || lon > 180)) {
      errors.push("The longitude must be between -180 and 180.");
    } else (fields as Record<string, unknown>).longitude = lon;
  }

  return { errors, fields };
}
