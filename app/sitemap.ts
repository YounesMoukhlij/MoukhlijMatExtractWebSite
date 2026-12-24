import type { MetadataRoute } from "next";
import { docs } from "@/lib/content";
import { site } from "@/lib/site";
import { locales } from "@/lib/i18n/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/method", "/validation", "/get-started", "/explore", "/laboratories", "/reviewers", "/cite", "/docs", "/changelog", ...docs.map((d) => `/docs/${d.slug}`)];
  return pages.flatMap((p) =>
    locales.map((lang) => ({
      url: `${site.url}/${lang}${p}/`,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${p}/`])) },
    })),
  );
}
