export const SITE_URL = "https://aurevio.pro";
export const siteLocales = ["en", "ua", "ru"] as const;
export type SiteLocale = (typeof siteLocales)[number];

export function localePath(path: string, locale: SiteLocale) {
  return locale === "en" ? path : `${path}?lang=${locale}`;
}
export function languageCode(locale: SiteLocale) {
  return locale === "ua" ? "uk" : locale;
}
export function languageAlternates(path: string) {
  return { en: localePath(path, "en"), uk: localePath(path, "ua"), ru: localePath(path, "ru"), "x-default": path };
}
export function seoAlternates(path: string, locale: SiteLocale) {
  return { canonical: localePath(path, locale), languages: languageAlternates(path) };
}
export function socialLocale(locale: SiteLocale) {
  const codes = { en: "en_GB", ua: "uk_UA", ru: "ru_RU" };
  return { locale: codes[locale], alternateLocale: siteLocales.filter(l => l !== locale).map(l => codes[l]) };
}

export const privacyLinkText={en:"Privacy information",ua:"Конфіденційність",ru:"Конфиденциальность"} as const;
