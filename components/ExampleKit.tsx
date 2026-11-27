"use client";

import { site } from "@/lib/site";
import { papers } from "@/lib/demo";
import { useI18n } from "./i18n";

/** The download of the worked example: the two CC BY papers, the expected values and a README. */
export function ExampleKitDownload() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-5 rounded-[24px] bg-surface shadow-[var(--shadow)] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium text-ink">mme-worked-example.zip</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-2">
          {t.home.kitDesc}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          <span dir="ltr">
            {papers.argyrodite.authors.split(",")[0]} et al., <i>{papers.argyrodite.journal.split(",")[0]}</i> ({papers.argyrodite.year}) ·{" "}
            {papers.garnet.authors.split(",")[0]} et al., <i>{papers.garnet.journal.split(",")[0]}</i> ({papers.garnet.year})
          </span>{" "}
          —{" "}
          <a className="underline decoration-rule-strong underline-offset-2 hover:text-ink" href="https://creativecommons.org/licenses/by/4.0/">
            {t.home.kitCredit}
          </a>
        </p>
      </div>
      <a
        href={site.exampleKit}
        download
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[0.93rem] font-medium text-paper transition hover:opacity-90"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2v9M4.5 7.5 8 11l3.5-3.5M3 14h10" />
        </svg>
        {t.common.download}
      </a>
    </div>
  );
}
