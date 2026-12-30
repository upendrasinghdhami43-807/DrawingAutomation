export const locales = ["en", "hi", "ne"] as const;
export type Locale = (typeof locales)[number];
export type Localized = Record<Locale, string>;

export const LOCALE_COOKIE = "lang";

export const localeNames: Localized = { en: "English", hi: "हिन्दी", ne: "नेपाली" };

export const speechLang: Localized = { en: "en-IN", hi: "hi-IN", ne: "ne-NP" };

export function toLocale(value: string | undefined): Locale {
  return locales.find((locale) => locale === value) ?? "en";
}
