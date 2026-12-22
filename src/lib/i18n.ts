import raw from "./translations.json";
import type { Locale } from "./types";

export const LOCALES: Locale[] = ["en", "id", "fr"];

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "id" || value === "fr";
}

export function getTranslations(locale: Locale) {
  return raw[locale] as typeof raw.en;
}

export type Translations = ReturnType<typeof getTranslations>;

export function t(
  dict: Translations,
  key: string,
  replaces: Record<string, string | number> = {}
): string {
  const value = key.split(".").reduce<unknown>((carry, part) => {
    if (carry && typeof carry === "object" && part in carry) {
      return (carry as Record<string, unknown>)[part];
    }
    return undefined;
  }, dict);

  if (typeof value !== "string") return key;
  return value.replace(/:(\w+)/g, (_, name: string) =>
    name in replaces ? String(replaces[name]) : `:${name}`
  );
}

/** Mirrors Laravel's trans_choice for the pluralization strings used in the UI. */
export function choice(
  dict: Translations,
  key: string,
  count: number,
  replaces: Record<string, string | number> = {}
): string {
  const value = key.split(".").reduce<unknown>((carry, part) => {
    if (carry && typeof carry === "object" && part in carry) {
      return (carry as Record<string, unknown>)[part];
    }
    return undefined;
  }, dict);

  if (typeof value !== "string") return key;

  const segments = value.split("|").map((segment) => {
    const match = /^\s*(\{|\[)([^}\]]+)(\}|\])\s*(.*)$/.exec(segment);
    if (!match) return { min: -Infinity, max: Infinity, text: segment };
    const [, open, range, , text] = match;
    const [rawMin, rawMax] = range.split(",").map((part) => part.trim());
    const min = Number(rawMin);
    const max = open === "{" ? min : rawMax === "*" ? Infinity : Number(rawMax);
    return { min, max, text };
  });

  const match =
    segments.find((segment) => count >= segment.min && count <= segment.max) ??
    segments.find((segment) => segment.min === -Infinity) ??
    segments[segments.length - 1];

  return match.text.replace(/:(\w+)/g, (_, name: string) =>
    name in replaces ? String(replaces[name]) : `:${name}`
  );
}
