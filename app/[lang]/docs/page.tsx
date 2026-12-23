import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { PageHeader, Container } from "@/components/ui";
import { ArrowRight } from "@/components/Icons";
import { docs, readContent } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/docs", {
    title: "Documentation",
    description:
      "The manual, every command, the data dictionary, the evaluation and the known limitations of MoukhlijMatExtract.",
  });
}

const groupInfo = {
  Use: "Install it, run it, and find every option.",
  Reference: "What the outputs hold, and the families the web search covers.",
  Evidence: "How accurate the extraction is, how it is measured, and what it does not do well.",
} as const;

export default async function DocsIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Documentation"
        title={<>Everything, in the project’s <span className="accent-italic">own words</span></>}
        lead="These pages are the documents of the repository, rendered as they are written there. They are kept in step with the installed version: each command’s reference is generated from its own --help."
      />
      <Container className="py-14">
        <div className="space-y-14">
          {(Object.keys(groupInfo) as (keyof typeof groupInfo)[]).map((g) => (
            <section key={g} className="grid gap-6 lg:grid-cols-[13rem_1fr]">
              <div>
                <h2 className="font-display text-2xl text-ink">{g}</h2>
                <p className="mt-2 text-sm text-muted">{groupInfo[g]}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {docs.filter((d) => d.group === g).map((d) => {
                  const lines = readContent(d.file).split("\n").length;
                  return (
                    <Link
                      key={d.slug}
                      href={`/docs/${d.slug}`}
                      className="group flex flex-col rounded-[24px] bg-surface p-6 shadow-[var(--shadow)] transition hover:-translate-y-0.5"
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="font-display text-xl text-ink">{d.title}</span>
                        <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                      </span>
                      <span className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">{d.summary}</span>
                      <span className="mt-4 text-xs text-muted">{d.file.replace("docs/EVALUATION.md", "core/Evaluation/README.md")} · {lines} lines</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
          <section className="grid gap-6 lg:grid-cols-[13rem_1fr]">
            <div>
              <h2 className="font-display text-2xl text-ink">History</h2>
              <p className="mt-2 text-sm text-muted">Every change, release by release.</p>
            </div>
            <Link href="/changelog" className="group rounded-[24px] bg-surface p-6 shadow-[var(--shadow)] transition hover:-translate-y-0.5">
              <span className="flex items-center justify-between">
                <span className="font-display text-xl text-ink">Changelog</span>
                <ArrowRight className="h-4 w-4 text-muted group-hover:text-accent" />
              </span>
              <span className="mt-2 block text-sm text-ink-2">Keep a Changelog format, semantic versioning: a release that changes extracted values is at least a minor version.</span>
            </Link>
          </section>
        </div>
      </Container>
    </>
    </EnglishOnly>
  );
}
