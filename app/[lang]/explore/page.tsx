import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Container, PageHeader, Section } from "@/components/ui";
import { Explorer } from "@/components/Explorer";
import { asset } from "@/lib/site";
import { papers } from "@/lib/demo";
import about from "@/content/data.json";

const link = "text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent";
const file = asset("/data/values.csv");

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/explore", {
    title: "Explore the data",
    description:
      "Search, filter and download activation energies, conductivities and diffusion coefficients extracted by MoukhlijMatExtract, each with its paper and page.",
  });
}

const reading: [string, React.ReactNode][] = [
  ["Measured or computed", "“Measured” comes from an experiment. “Computed” comes from a simulation."],
  ["Bulk, grain boundary, total", "The part of the sample the value describes: inside the grains, between them, or both together."],
  ["(assumed)", "The paper does not say it, so MME filled it in with a rule. Read these with care."],
  ["Cited from another paper", "The paper quotes this value from earlier work. The DOI is that of the paper where MME read it."],
  ["Flagged", "MME itself doubts this value. A value without a flag can still be wrong."],
  ["Checked", "A person compared the value with the paper. “Not checked” means nobody has."],
];

export default async function ExplorePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow={about.label}
        title="Explore the data"
        lead={
          about.example
            ? "A first table to try, with the values MME extracts from its two example papers. The full database is not published yet."
            : `${about.values.toLocaleString("en-US")} values from ${about.papers.toLocaleString("en-US")} papers. Search them, filter them, and open the paper behind each one.`
        }
      />
      <Container className="py-12">
        <Callout tone="warn" title={about.example ? `Example data: ${about.values} values from ${about.papers} papers` : "Check a value before you use it"}>
          {about.example ? (
            <>
              This is what the program gives, not a corrected answer: nobody has corrected these values, and two of them are{" "}
              <Link href="/get-started#compare" className={link}>given to the wrong material</Link>. Use them to see how the
              table works, not as reference data.
            </>
          ) : (
            <>
              These values were extracted by a program, and {about.checked.toLocaleString("en-US")} of them were checked by a
              person. <Link href="/validation" className={link}>How accurate is it?</Link>
            </>
          )}
        </Callout>
        <div className="mt-8">
          <Explorer src={file} fileName={about.example ? "mme-example-values.csv" : "mme-values.csv"} />
          <noscript>
            <p className="mt-4 text-ink-2">
              The table needs JavaScript. You can still <a className={link} href={file}>download the CSV file</a>.
            </p>
          </noscript>
        </div>
      </Container>

      <Section title="How to read the table" className="border-t border-rule">
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {reading.map(([term, meaning]) => (
            <div key={term}>
              <dt className="font-medium text-ink">{term}</dt>
              <dd className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-2">{meaning}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 max-w-3xl space-y-3 text-[0.95rem] leading-relaxed text-ink-2">
          <p>
            The table gives the page of each value, never the sentence itself: the text of a paper belongs to its authors or
            its publisher. The CSV has a few more columns, explained in the{" "}
            <Link href="/docs/data-dictionary" className={link}>data dictionary</Link>. In the CSV, <i>property</i>,{" "}
            <i>unit</i>, <i>elements</i>, <i>assumed</i> and <i>checked_by_hand</i> are added by this site.
          </p>
          {about.extractedWith && <p>Extracted with {about.extractedWith}. Table made on {about.made}.</p>}
        </div>
        {about.example && (
          <div className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
            <p>
              The two papers are published under the{" "}
              <a className={link} href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a> licence:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 ps-5">
              {Object.values(papers).map((p) => (
                <li key={p.doi}>
                  {p.authors} <i>{p.title}</i>, {p.journal} ({p.year}). <a className={link} href={`https://doi.org/${p.doi}`}>doi:{p.doi}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </>
    </EnglishOnly>
  );
}
