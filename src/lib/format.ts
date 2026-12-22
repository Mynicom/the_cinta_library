import type { Translations } from "./i18n";

/**
 * Normalizes display casing for controlled-vocabulary terms while leaving URLs,
 * raw values, counts, acronyms and proper nouns untouched.
 */
export function formatTermLabel(name: string, dict: Translations): string {
  if (name === "none") return dict.catalogue.none_label;
  if (!name) return name;
  const first = name[0];
  // Only capitalize genuinely lowercase initial letters; acronyms, bracketed
  // prefixes such as [DEMO] and already-capitalized proper nouns stay as-is.
  return first >= "a" && first <= "z" ? first.toUpperCase() + name.slice(1) : name;
}
