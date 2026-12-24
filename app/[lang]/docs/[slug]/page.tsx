import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "@/components/i18n";
import { DocLayout } from "@/components/DocLayout";
import { EnglishOnly } from "@/components/EnglishOnly";
import { Markdown } from "@/components/Markdown";
import { Callout, Kbd } from "@/components/ui";
import { docs, getDoc } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; lang: string }> }): Promise<Metadata> {
  const { slug, lang } = await params;
  const doc = docs.find((d) => d.slug === slug);
  return doc ? pageMetadata(lang, `/docs/${slug}`, { title: doc.title, description: doc.summary }) : {};
}

export default async function DocPage({ params }: { params: Promise<{ slug: string; lang: string }> }) {
  const { slug, lang } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();
  const index = docs.findIndex((d) => d.slug === slug);
  const prev = docs[index - 1];
  const next = docs[index + 1];
  const repoPath = doc.meta.file === "docs/EVALUATION.md" ? "core/Evaluation/README.md" : doc.meta.file;

  return (
    <EnglishOnly lang={lang}>
    <DocLayout active={slug} title={doc.meta.title} summary={doc.meta.summary} file={repoPath} headings={doc.headings}>
      {slug === "manual" && !site.pypiPublished && (
        <div className="mb-10">
          <Callout tone="warn" title="Not on PyPI yet">
            Where the manual says <Kbd>pip install moukhlijmatextract</Kbd>, follow{" "}
            <Link href="/get-started#install" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">these steps</Link>{" "}
            instead until the package is published.
          </Callout>
        </div>
      )}
      <Markdown source={doc.body} base={repoPath.replace(/[^/]+$/, "")} />
      <nav aria-label="Next and previous documents" className="mt-16 grid gap-4 border-t border-rule pt-8 sm:grid-cols-2">
        {prev ? (
          <Link href={`/docs/${prev.slug}`} className="rounded-[20px] bg-surface shadow-[var(--shadow)] p-4 transition hover:border-rule-strong">
            <span className="text-xs text-muted">← Previous</span>
            <span className="mt-1 block font-medium text-ink">{prev.title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link href={`/docs/${next.slug}`} className="rounded-[20px] bg-surface shadow-[var(--shadow)] p-4 text-right transition hover:border-rule-strong">
            <span className="text-xs text-muted">Next →</span>
            <span className="mt-1 block font-medium text-ink">{next.title}</span>
          </Link>
        )}
      </nav>
    </DocLayout>
    </EnglishOnly>
  );
}
