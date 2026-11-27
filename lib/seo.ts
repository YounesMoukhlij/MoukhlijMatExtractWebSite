import type { Metadata } from "next";
import { site } from "@/lib/site";
import { defaultLocale, isLocale, localeInfo, locales, type Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n";

/**
 * The metadata every page needs for itself, not the home page's: its own canonical address, the same page in each
 * other language (hreflang), and the address shared on social networks. `path` is the page without the language,
 * "" for the home page, "/method" for the method.
 */
export function pageMetadata(lang: string, path: string, { title, description }: { title?: string; description?: string } = {}): Metadata {
  const l: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDict(l);
  const desc = description ?? t.home.metaDescription;
  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates: {
      canonical: `/${l}${path}`,
      languages: { ...Object.fromEntries(locales.map((x) => [x, `/${x}${path}`])), "x-default": `/${defaultLocale}${path}` },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: title ? `${title} · ${site.short}` : `${site.name} (${site.short})`,
      description: desc,
      url: `${site.url}/${l}${path}`,
      locale: localeInfo[l].og,
      alternateLocale: locales.filter((x) => x !== l).map((x) => localeInfo[x].og),
    },
  };
}
