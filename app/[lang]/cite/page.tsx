import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import { Callout, Container, PageHeader } from "@/components/ui";
import { CitationBlock } from "@/components/CitationBlock";
import { OrcidIcon } from "@/components/Icons";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/cite", {
    title: "Cite",
    description:
      "How to cite MoukhlijMatExtract, its author, and its license.",
  });
}

const year = site.released.slice(0, 4);
const doiLine = site.doi ? `,\n  doi       = {${site.doi}}` : "";

const bibtex = `@software{moukhlij_mme_${year},
  author    = {Moukhlij, Younes},
  title     = {{MoukhlijMatExtract (MME)}: extraction, ranking and classification
               of battery-materials data from scientific papers},
  year      = {${year}},
  version   = {${site.version}},
  license   = {AGPL-3.0-or-later},
  url       = {${site.repo}}${doiLine}
}`;

const apa = `Moukhlij, Y. (${year}). MoukhlijMatExtract (MME) (Version ${site.version}) [Computer software]. ${
  site.doi ? `https://doi.org/${site.doi}` : site.repo
}`;

const cff = `cff-version: 1.2.0
title: "MoukhlijMatExtract (MME)"
type: software
version: "${site.version}"
license: AGPL-3.0-or-later
repository-code: "${site.repo}"
authors:
  - family-names: Moukhlij
    given-names: Younes
    affiliation: "${site.author.affiliation}"
    orcid: "https://orcid.org/${site.author.orcid}"`;

export default async function CitePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Cite"
        title="Citing MoukhlijMatExtract"
        lead="If you use MME in your research, please cite the software and the version you used: a database can always be traced to the code that made it, since a release that changes extracted values is at least a minor version."
      />
      <Container className="py-14">
        <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-8">
            <CitationBlock label="BibTeX" text={bibtex} />
            <CitationBlock label="APA" text={apa} wrap />
            <CitationBlock label="CITATION.cff (excerpt)" text={cff} />
            {!site.doi && (
              <Callout tone="note" title="A DOI is on its way">
                The software is described for Zenodo in <code className="font-mono text-[0.85em]">.zenodo.json</code>; once a
                release is deposited, its DOI will be added here and to CITATION.cff. GitHub also shows a <em>Cite this
                repository</em> button on the repository page.
              </Callout>
            )}
            <section className="pt-4">
              <h2 className="font-display text-2xl text-ink">Also cite the data you use</h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
                Every value in a database names its paper. When results rest on specific values, cite the papers they come
                from. A dataset made with <code className="font-mono text-[0.85em]">mme-ml-export</code> carries a
                datasheet, its settings and the source of every value, and can be deposited on Zenodo for a DOI of its own.
              </p>
            </section>
            <section>
              <h2 className="font-display text-2xl text-ink">License</h2>
              <div className="mt-3 space-y-3 text-[0.95rem] leading-relaxed text-ink-2">
                <p>
                  MoukhlijMatExtract is free software under the{" "}
                  <a className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="https://www.gnu.org/licenses/agpl-3.0.html">GNU Affero General Public License</a>,
                  version 3 or later. It reads PDFs with PyMuPDF, which is licensed under the AGPL; a program built on it and
                  shared must be shared under the same terms. Every other dependency is under a permissive license (MIT, BSD,
                  Apache-2.0).
                </p>
                <p>
                  The license covers the software, not the data it extracts from papers. Text quoted from a paper
                  keeps that paper’s own license.
                </p>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[24px] bg-surface shadow-[var(--shadow)] p-6">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">Author</p>
              <p className="mt-3 font-display text-2xl text-ink">{site.author.name}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{site.author.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{site.author.affiliation}</p>
              <p className="mt-2 text-sm text-ink-2">Software engineering, {site.author.school}</p>
              <div className="mt-5 space-y-2 border-t border-rule pt-5 text-sm">
                <a href={`https://orcid.org/${site.author.orcid}`} className="flex items-center gap-2 text-ink-2 hover:text-ink">
                  <OrcidIcon className="h-4 w-4" /> {site.author.orcid}
                </a>
                <a href={`mailto:${site.author.email}`} className="block text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">{site.author.email}</a>
              </div>
            </div>
            <div className="rounded-[24px] bg-surface shadow-[var(--shadow)] p-6 text-sm">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">This version</p>
              <dl className="mt-3 space-y-2">
                {[
                  ["Version", site.version],
                  ["License", site.license],
                  ["Language", "Python ≥ 3.11"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-mono text-[0.8rem] text-ink">{v}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">PyPI</dt>
                  <dd className="text-right font-mono text-[0.8rem]">
                    {site.pypiPublished ? (
                      <a className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href={site.pypi}>moukhlijmatextract</a>
                    ) : (
                      "not published yet"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </Container>
    </>
    </EnglishOnly>
  );
}
