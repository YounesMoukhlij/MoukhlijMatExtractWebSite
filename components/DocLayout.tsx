import Link from "@/components/i18n";
import { Container, PageHeader } from "./ui";
import { TocNav } from "./TocNav";
import type { Heading } from "@/lib/content";
import { docs } from "@/lib/content";
import { repoFile } from "@/lib/site";
import { ExternalIcon } from "./Icons";

/** A three-column reading layout: the documents, the text, the headings of this document. */
export function DocLayout({
  active,
  title,
  summary,
  file,
  headings,
  children,
}: {
  active?: string;
  title: string;
  summary: string;
  file?: string;
  headings: Heading[];
  children: React.ReactNode;
}) {
  const groups = ["Use", "Reference", "Evidence"] as const;
  return (
    <>
    <PageHeader eyebrow="Documentation" title={title} lead={summary}>
      {file && (
        <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/55">
          <span>
            From the repository: <code className="font-mono">{file}</code>
          </span>
          <a href={repoFile(file)} className="inline-flex items-center gap-1 hover:text-white">
            View source <ExternalIcon />
          </a>
          <Link href="/docs" className="hover:text-white lg:hidden">All documents</Link>
        </p>
      )}
    </PageHeader>
    <Container className="py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_14rem]">
        <aside className="hidden lg:block">
          <nav aria-label="Documents" className="sticky top-28 space-y-7 text-sm">
            <Link href="/docs" className="block font-medium text-ink hover:text-accent">← All documents</Link>
            {groups.map((g) => (
              <div key={g}>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">{g}</p>
                <ul className="mt-2.5 space-y-1 border-s border-rule">
                  {docs.filter((d) => d.group === g).map((d) => (
                    <li key={d.slug}>
                      <Link
                        href={`/docs/${d.slug}`}
                        aria-current={active === d.slug ? "page" : undefined}
                        className={`-ms-px block border-s py-1 ps-3 transition ${
                          active === d.slug ? "border-accent font-medium text-ink" : "border-transparent text-ink-2 hover:border-rule-strong hover:text-ink"
                        }`}
                      >
                        {d.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">History</p>
              <ul className="mt-2.5 border-s border-rule">
                <li>
                  <Link
                    href="/changelog"
                    className={`-ms-px block border-s py-1 ps-3 ${active === "changelog" ? "border-accent font-medium text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}
                  >
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </aside>

        <article className="min-w-0">
          {headings.length > 2 && (
            <details className="mb-8 rounded-[20px] bg-surface px-5 py-4 shadow-[var(--shadow)] xl:hidden">
              <summary className="cursor-pointer text-sm font-medium text-ink">On this page</summary>
              <ul className="mt-3 space-y-1.5 text-sm">
                {headings.filter((h) => h.depth === 2).map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-ink-2 hover:text-ink">{h.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="mt-2">{children}</div>
        </article>

        {headings.length > 2 && (
          <aside className="hidden xl:block">
            <TocNav headings={headings} />
          </aside>
        )}
      </div>
    </Container>
    </>
  );
}
