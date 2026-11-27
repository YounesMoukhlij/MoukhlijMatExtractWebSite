import { I18nProvider } from "./i18n";
import { EnglishNote } from "./EnglishNote";
import { getDict, en } from "@/lib/i18n";
import { isLocale, localeInfo, type Locale } from "@/lib/i18n/config";

/**
 * A technical page kept in English. In another language: a small note in that language, and the page in English
 * (marked lang="en", left to right) — its client components get the English dictionary, its links keep the language.
 */
export function EnglishOnly({ lang, children }: { lang: string; children: React.ReactNode }) {
  const l: Locale = isLocale(lang) ? lang : "en";
  if (l === "en") return <>{children}</>;
  const t = getDict(l);
  return (
    <>
      <div lang="en" dir="ltr">
        <I18nProvider lang={l} t={en} contentLang="en">
          {children}
        </I18nProvider>
      </div>
      <EnglishNote title={t.common.englishOnlyTitle} body={t.common.englishOnlyBody} lang={l} dir={localeInfo[l].dir} />
    </>
  );
}
