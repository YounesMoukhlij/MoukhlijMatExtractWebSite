// The languages of the site. English is the reference: every dictionary must have the same keys (lib/i18n/en.ts).

export const locales = ["en", "fr", "ar", "es", "it", "de", "pt", "ru", "zh", "ja"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeInfo: Record<Locale, { native: string; english: string; dir: "ltr" | "rtl"; og: string }> = {
  en: { native: "English", english: "English", dir: "ltr", og: "en_US" },
  fr: { native: "Français", english: "French", dir: "ltr", og: "fr_FR" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl", og: "ar_MA" },
  es: { native: "Español", english: "Spanish", dir: "ltr", og: "es_ES" },
  it: { native: "Italiano", english: "Italian", dir: "ltr", og: "it_IT" },
  de: { native: "Deutsch", english: "German", dir: "ltr", og: "de_DE" },
  pt: { native: "Português", english: "Portuguese", dir: "ltr", og: "pt_BR" },
  ru: { native: "Русский", english: "Russian", dir: "ltr", og: "ru_RU" },
  zh: { native: "中文", english: "Chinese", dir: "ltr", og: "zh_CN" },
  ja: { native: "日本語", english: "Japanese", dir: "ltr", og: "ja_JP" },
};

export const isLocale = (s: string): s is Locale => (locales as readonly string[]).includes(s);

/** Prefixes an internal path with the language: "/about" → "/fr/about". Files and external links are left alone. */
export function localize(href: string, lang: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (/^\/(downloads|logos|team|_next)\//.test(href) || /\.[a-z0-9]+$/i.test(href.split("#")[0])) return href;
  const first = href.split(/[/?#]/)[1];
  if (first && isLocale(first)) return href;
  return href === "/" ? `/${lang}` : `/${lang}${href}`;
}

/** The same path in another language: "/fr/about" → "/de/about". */
export function switchLocale(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}
