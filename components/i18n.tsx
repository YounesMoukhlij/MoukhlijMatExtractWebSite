"use client";

import NextLink from "next/link";
import { createContext, useContext } from "react";
import type { ComponentProps } from "react";
import type { Dict } from "@/lib/i18n/en";
import { localize, type Locale } from "@/lib/i18n/config";

type Ctx = { lang: Locale; t: Dict; contentLang: Locale };
const I18n = createContext<Ctx | null>(null);

/** Gives client components the language of the page and its dictionary. */
export function I18nProvider({ lang, t, contentLang, children }: { lang: Locale; t: Dict; contentLang?: Locale; children: React.ReactNode }) {
  return <I18n.Provider value={{ lang, t, contentLang: contentLang ?? lang }}>{children}</I18n.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18n);
  if (!ctx) throw new Error("useI18n outside I18nProvider");
  return ctx;
}

/** next/link that keeps the reader in their language: href="/about" goes to /fr/about on a French page. */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const ctx = useContext(I18n);
  const h = typeof href === "string" && ctx ? localize(href, ctx.lang) : href;
  return <NextLink href={h} {...rest} />;
}
