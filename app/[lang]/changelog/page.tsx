import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import { DocLayout } from "@/components/DocLayout";
import { Markdown } from "@/components/Markdown";
import { headingsOf, readContent } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/changelog", {
    title: "Changelog",
    description:
      "Every change to MoukhlijMatExtract, release by release.",
  });
}

export default async function ChangelogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const body = readContent("CHANGELOG.md").replace(/^#\s+.*\n+/, "");
  // Only the releases go in the side list: the ### groups (Added, Fixed …) repeat in each.
  const headings = headingsOf(body).filter((h) => h.depth === 2);
  return (
    <EnglishOnly lang={lang}>
    <DocLayout
      active="changelog"
      title="Changelog"
      summary="All notable changes, in the Keep a Changelog format, with semantic versioning."
      file="CHANGELOG.md"
      headings={headings}
    >
      <Markdown source={body} base="" />
    </DocLayout>
    </EnglishOnly>
  );
}
