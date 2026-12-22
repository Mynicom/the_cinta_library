import { cookies } from "next/headers";
import { getTranslations, isLocale } from "./i18n";
import type { Locale } from "./types";
import { LOCALE_COOKIE } from "./auth";

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  const value = jar.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "en";
}

export async function getUi() {
  const locale = await getLocale();
  return { locale, dict: getTranslations(locale) };
}
