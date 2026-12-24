import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Card, Container, DataTable, Figure, Kbd, PageHeader, Section } from "@/components/ui";
import { PrecisionChart, RecallChart } from "@/components/charts";
import { CodeBlock } from "@/components/CodeBlock";
import { facts } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/validation", {
    title: "Validation",
    description:
      "How accurate MoukhlijMatExtract is: precision on held-out, hand-checked papers and recall against curated databases, with 95 % intervals — and how to measure it yourself.",
  });
}

const headline = [
  { value: "95 %", label: "of numbers read correctly", note: "on an earlier round of 80 values" },
  { value: "37–41 %", label: "of activation energies fully correct", note: "all five fields right, held-out papers" },
  { value: "57–62 %", label: "counting the doubtful cases", note: "two rounds, 158 values" },
  { value: "36–50 %", label: "of curated materials found", note: "OBELiX and Liverpool Ionics" },
];

export default async function ValidationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Validation"
        title="What was measured — including what does not work well"
        lead="A reviewer should know how far to trust a database before using it. These are the measurements made in November 2026, as the repository reports them, with their intervals and their methods. The held-out evaluation of § 4 will replace the first precision figures."
      />

      <Container className="pt-12">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-rule bg-rule lg:grid-cols-4">
          {headline.map((h) => (
            <div key={h.label} className="bg-surface p-5 sm:p-6">
              <dt className="sr-only">{h.label}</dt>
              <dd>
                <span className="block font-display text-3xl tracking-tight text-ink tabular-nums sm:text-4xl">{h.value}</span>
                <span className="mt-2 block text-sm font-medium leading-snug text-ink">{h.label}</span>
                <span className="mt-1 block text-xs text-muted">{h.note}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 max-w-3xl">
          <Callout tone="warn" title="The headline">
            MME reads the number itself almost always right. Most of its errors are in <em>what the number is a value
            of</em>: the wrong member of a series, a doped sample stored as its parent, a composite stored as its ceramic.
            No simple filter of the columns reached 90 % precision on both rounds. The values of a publication should be
            checked by a person — and MME has the tools for that.
          </Callout>
        </div>
      </Container>

      <Section
        number="1"
        title="Precision on held-out papers"
        lead="An independent audit of every activation energy the ranking would use, in 40 random legal web papers that had not been used to write or check the rules — done twice, on two different sets of papers."
      >
        <Figure
          number="1"
          caption="Share of activation energies fully correct, and correct if the doubtful cases are counted right, with 95 % intervals. Round G was measured after fixing what round F showed. Source: docs/LIMITATIONS.md § 2."
        >
          <PrecisionChart />
        </Figure>
        <div className="mt-6 max-w-3xl">
          <Callout tone="note" title="An indication, not a benchmark">
            The judgements behind these two rounds were not kept with the project, so they cannot be checked again. Doped
            samples have also become materials of their own since, and the effect of that change has not been measured yet.
          </Callout>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">When is a value fully correct?</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">All five must be right:</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-2 marker:text-muted">
              <li>the number;</li>
              <li>the material — a doped sample stored under its parent formula counts as wrong;</li>
              <li>the origin, attribution and transport component;</li>
              <li>the kind of energy;</li>
              <li>that the material is a candidate electrolyte.</li>
            </ol>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Where the errors are</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-2">
              <li>• a doped sample stored under its parent formula (“Ga–LLZO” as Li₇La₃Zr₂O₁₂);</li>
              <li>• a composite or polymer electrolyte stored as its ceramic or its salt;</li>
              <li>• another member of a composition series;</li>
              <li>• a value the sentence gives for something else.</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              The rest are the measured/computed label, the mobile ion, or the kind of energy. Values whose material came
              from the paragraph rather than their own sentence are the least reliable.
            </p>
          </Card>
        </div>
      </Section>

      <Section
        number="2"
        title="Recall against curated databases"
        lead="mme-eval reference looks for every entry of two curated databases of lithium solid electrolytes among the conductivities MME extracts from the same papers — their legal open copies only. Measured on 2026-11-08, before the release of version 1.0.0."
        className="border-t border-rule"
      >
        <Figure
          number="2"
          caption="Share of the curated entries found: the material alone; the material with its value within 0.1 decade; and within 2 %. Before the fixes of this version the same papers gave 28.1 / 7.8 / 4.7 % (OBELiX) and 47.9 / 4.2 / 0.0 % (Liverpool). Source: docs/LIMITATIONS.md § 1."
        >
          <RecallChart />
        </Figure>
        <h3 className="mt-12 font-display text-2xl text-ink">Why recall is low</h3>
        <p className="mt-3 max-w-2xl text-ink-2">Mostly for reasons out of reach of any extractor that reads text:</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ["Values that exist only in figures", "About 40 % of the curated entries of the papers read (47 of 112) are not printed as numbers anywhere: the curators read them off Arrhenius plots. Of the 65 entries whose number is printed, 8 are found exactly."],
            ["Compositions named otherwise", "A curated entry gives the analysed composition (Li6.46Al0.15La3Zr1.95O11.86); the paper often names the sample by its nominal formula, a dopant (“Al-doped LLZO”) or a label."],
            ["Tables that lose their layout", "Some PDF tables come out with their rows merged into one cell — one benchmark table held nine compositions and three columns in a single cell."],
            ["A small sample", "Only 38 of the ~410 papers of the two databases had a legal open copy that could be read in that run. Institutionally obtained PDFs widen the sample."],
          ].map(([h, b], i) => (
            <Card key={h}>
              <p className="font-mono text-xs text-accent">0{i + 1}</p>
              <h4 className="mt-2 font-semibold text-ink">{h}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{b}</p>
            </Card>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm text-muted">
          Only recall is measured here: a curated database lists one or a few values per material, so a value it lacks is
          not an error. Precision is measured on hand-annotated papers (§ 1).
        </p>
      </Section>

      <Section
        number="3"
        title="Do the flags point at the right values?"
        lead="The confidence score and the needs_check flag are meant to direct a person’s attention. Their value is measured, not assumed."
        className="border-t border-rule"
      >
        <DataTable
          head={["Signal", "Measured on", "Result"]}
          rows={[
            [<Kbd key="c">confidence</Kbd>, "60 values read by hand (2026-11-09)", "separates right from wrong only weakly: mean 0.66 for right values, 0.56 for wrong ones"],
            [<Kbd key="n">needs_check</Kbd>, "the same 60 values", "flagged 4 of 12 wrong values, and 11 of 39 right ones; about a third of the web database"],
            ["Arrhenius cross-check", "the web database, November 2026", "11 values checkable, 6 inconsistent with the paper’s own conductivities"],
          ]}
        />
        <p className="mt-5 max-w-3xl text-sm text-muted">
          So a flag says where to look first, and an unflagged value can still be wrong. Use the confidence score to sort
          values, not as a probability.
        </p>
      </Section>

      <Section
        id="protocol"
        number="4"
        title="A protocol fixed before the draw"
        lead="The held-out evaluation for the garnet/NASICON study was written on 2026-11-14, before any of its papers was drawn or looked at. Changes made since are listed in it, all made before any paper was annotated; a change after the draw is reported as a deviation, with its reason."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Held-out papers", "Papers used before to develop or check the rules are removed from the database before the draw, and listed."],
            ["Fixed draw", "60 papers, seed 20261114, drawn with and without extracted values, so recall counts what was missed. Extended to 90 if they give fewer than 96 activation energies."],
            ["Scores per field", "Number, material, component, origin, kind, attribution, ion — so a reader sees which part fails. Bootstrap intervals over the papers, since the values of one paper are not independent."],
          ].map(([h, b]) => (
            <Card key={h}>
              <h3 className="font-semibold text-ink">{h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{b}</p>
            </Card>
          ))}
        </div>
        <p className="mt-6">
          <Link href="/docs/evaluation-protocol" className="text-[0.95rem] font-medium text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">
            Read the full protocol →
          </Link>
        </p>
      </Section>

      <Section
        id="measure"
        number="5"
        title="Measure it yourself"
        lead="The evaluation tool ships with MME. Draw papers at random, mark each value, and compute the scores — on your own database, for your own publication."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <CodeBlock
            title="mme-eval"
            code={`mme-eval sheet                     # 60 papers drawn at random -> Evaluation/annotation.xlsx
# annotate it: its Guide sheet says how (correct / partly / wrong, values missed)
mme-eval score                     # precision, recall, F1, per field, 95 % intervals
mme-eval agree a.xlsx b.xlsx       # two annotators: Cohen's kappa
mme-eval reference                 # recall against OBELiX and Liverpool
mme-eval score --predictions cde.csv   # another tool, scored the same way`}
          />
          <ul className="space-y-4 text-[0.95rem] leading-relaxed text-ink-2">
            <li>
              <b className="text-ink">Two levels.</b> The right value; and the right value for the right material, compared by
              composition (Li₆PS₅Cl = Li₁₂P₂S₁₀Cl₂).
            </li>
            <li>
              <b className="text-ink">Reproducible draws.</b> The same databases and seed always give the same papers; the
              workbook records the date, version, seed and a fingerprint of the databases.
            </li>
            <li>
              <b className="text-ink">Against other tools.</b> A ChemDataExtractor 2 baseline is included; any tool’s values,
              as a CSV, are scored exactly as MME is, with the F1 difference, its interval and a p-value.
            </li>
            <li>
              <b className="text-ink">Also in the window.</b> <em>Evaluate…</em>, next to each extraction, runs the same three
              steps.
            </li>
          </ul>
        </div>
      </Section>

      <Section
        number="6"
        title="Tested software"
        lead={`${facts.tests} automated tests run on every push, on Python 3.11, 3.12 and 3.13 under Linux and on Python 3.13 under macOS and Windows.`}
        className="border-t border-rule"
      >
        <DataTable
          head={["Job", "Platforms", "Checks"]}
          rows={[
            ["tests", "Ubuntu 24.04 · Python 3.11, 3.12, 3.13 — macOS, Windows · Python 3.13", `the full suite (${facts.tests} tests in ${facts.testFiles} files), with Tesseract and the spaCy model installed`],
            ["package", "Ubuntu 24.04 · Python 3.13", "builds the wheel, installs it in a clean environment, runs every command from outside the source folder, checks the metadata, and that no secret or test ships"],
            ["worked example", "every test run", "extracts the two example papers again and compares with resources/examples/expected_values.csv"],
          ]}
        />
      </Section>
    </>
    </EnglishOnly>
  );
}
