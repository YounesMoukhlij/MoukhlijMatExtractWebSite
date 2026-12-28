import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Card, Container, DataTable, Figure, Formula, Kbd, PageHeader, Section } from "@/components/ui";
import { PrecisionChart, RecallChart } from "@/components/charts";
import { CodeBlock } from "@/components/CodeBlock";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/validation", {
    title: "How accurate is it?",
    description:
      "How often MoukhlijMatExtract reads a value correctly, with the date, the sample size and the uncertainty of each figure, and how to check values yourself in the Verify tab.",
  });
}

const link = "text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent";

// Every figure of this page is in docs/LIMITATIONS.md of the project; nothing here is measured or computed by the site.
const none = <span className="text-muted">not given</span>;
const rounds = "40 random papers, one person";
const measurements: React.ReactNode[][] = [
  ["Is the number itself right?", <b key="v" className="text-ink">95 %</b>, none, "80 values", "an earlier round; its date is not given"],
  ["Is the whole record right? First round (F)", <b key="v" className="text-ink">37 %</b>, "27–48 %", `76 values, ${rounds}`, "November 2026"],
  ["The same, if every doubtful case is right", <b key="v" className="text-ink">62 %</b>, "51–72 %", "the same 76 values", "November 2026"],
  ["Is the whole record right? Second round (G), after corrections to the program", <b key="v" className="text-ink">41 %</b>, "31–52 %", `82 values, ${rounds}, other papers`, "November 2026"],
  ["The same, if every doubtful case is right", <b key="v" className="text-ink">57 %</b>, "47–67 %", "the same 82 values", "November 2026"],
];
const found: React.ReactNode[][] = [
  ["OBELiX", <b key="v" className="text-ink">35.9 %</b>, "12.5 %", "9.4 %", "64 entries, 27 papers", none, "8 November 2026"],
  ["Liverpool Ionics Dataset", <b key="v" className="text-ink">50.0 %</b>, "6.2 %", "2.1 %", "48 entries, 11 papers", none, "8 November 2026"],
];

export default async function ValidationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Validation"
        title="How accurate is it?"
        lead="MME reads the number almost always right. It is much less sure of what the number belongs to: the material, the part of the sample, the kind of measurement. So check a value before you rely on it."
      />

      <Container className="pt-12">
        <div className="max-w-3xl">
          <Callout tone="warn" title="These are results of the November 2026 development version">
            They come from small samples, and they are not a benchmark of the version you install today. A new benchmark is
            planned: <Link href="/docs/evaluation-protocol" className={link}>its protocol</Link> is already written. The rules that read
            values and the ranking have changed since (<Link href="/changelog" className={link}>changelog</Link>, December 2026), and
            nobody has measured the effect yet. Until the new
            results are here, read the figures below as an indication.
          </Callout>
        </div>
      </Container>

      <Section
        id="number-or-record"
        title="“The number is right” is not “the whole record is right”"
        lead="A value in the database is more than a number. It is a small record: this number, for this material, measured in this way. The number can be right and the record still wrong."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">An example</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              A paper says that its sample with x = 50 conducts 1.8 mS cm⁻¹, more than a glass and more than the{" "}
              <Formula>LiBH4</Formula> crystal. MME reads 1.8 mS cm⁻¹ correctly, but gives it to <Formula>LiBH4</Formula>, the
              formula nearest to the number.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              <b className="text-ink">The number is right. The record is wrong.</b> Anyone who looks up <Formula>LiBH4</Formula> gets
              the conductivity of another material.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">When is a record fully right?</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">When all five of these are right:</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[0.95rem] text-ink-2 marker:text-muted">
              <li>the number;</li>
              <li>the material (a doped sample stored as its undoped parent is wrong);</li>
              <li>measured or computed, the paper’s own or cited, bulk or total;</li>
              <li>the kind of energy;</li>
              <li>that the material is a candidate electrolyte.</li>
            </ol>
          </Card>
        </div>
      </Section>

      <Section
        id="precision"
        title="When MME gives a value, is it right?"
        lead="One person compared activation energies with the papers they came from. The papers were drawn at random and had not been used to write or test the rules of the program."
        className="border-t border-rule"
      >
        <DataTable
          caption="Activation energies only. The uncertainty is a 95 % interval: the true share probably lies between these two figures."
          head={["Question", "Yes", "Uncertainty", "Sample", "Date"]}
          rows={measurements}
        />
        <div className="mt-8">
          <Figure
            number="1"
            caption="Share of activation energies whose whole record is right, and the share if every doubtful case is right, with 95 % intervals. November 2026 development version; 76 values (round F) and 82 values (round G), each from 40 random papers. Source: docs/LIMITATIONS.md, section 2."
          >
            <PrecisionChart />
          </Figure>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">Where the errors are</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.95rem] leading-relaxed text-ink-2 marker:text-muted">
              <li>a doped sample stored as its parent: “Ga–LLZO” as <Formula>Li7La3Zr2O12</Formula>;</li>
              <li>a composite or a polymer electrolyte stored as its ceramic or its salt;</li>
              <li>another member of the same series of compositions;</li>
              <li>a number the sentence gives for something else.</li>
            </ul>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              The least sure are the values whose material is not named in their own sentence. No simple filter reached 90 % in
              both rounds.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">What these figures cannot tell you</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.95rem] leading-relaxed text-ink-2 marker:text-muted">
              <li>The judgements were not kept with the project, so nobody can check them again.</li>
              <li>They cover activation energies in range that MME had not flagged. This precision was not measured for the other properties.</li>
              <li>One person judged every value, so there is no second opinion.</li>
            </ul>
          </Card>
        </div>
      </Section>

      <Section
        id="recall"
        title="How many of the known values does it find?"
        lead="Two databases made by hand list conductivities of lithium solid electrolytes. MME read the same papers, when a legal open copy existed, and we counted how many of their entries it found."
        className="border-t border-rule"
      >
        <DataTable
          caption="Ionic conductivities. The project’s document gives no uncertainty for these shares; with samples this small, it is large."
          head={["Database", "Material found", "… with its value, within 0.1 decade", "… within 2 %", "Sample", "Uncertainty", "Date"]}
          rows={found}
        />
        <div className="mt-8">
          <Figure
            number="2"
            caption="Share of the entries of the two databases that MME found, on 8 November 2026 with the development version: 64 entries of 27 papers (OBELiX), 48 entries of 11 papers (Liverpool). No uncertainty is given. Source: docs/LIMITATIONS.md, section 1."
          >
            <RecallChart />
          </Figure>
        </div>
        <h3 className="mt-12 font-display text-2xl text-ink">Why so few?</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ["Many values are only in plots", "47 of the 112 entries are not printed as numbers anywhere: the authors of the databases read them off plots. MME reads text, tables and captions, not plots. Of the 65 printed entries, it found 8 exactly."],
            ["The same material has several names", "A database gives the analysed composition; the paper may write only “Al-doped LLZO”, or a label. The entry then counts as not found, even when MME read its value."],
            ["Some tables lose their layout", "In some PDFs, the rows of a table run together into one cell. MME can no longer tell which value belongs to which material."],
            ["Few papers could be read", "Only 38 of the roughly 410 papers of the two databases could be read in that run."],
          ].map(([h, b]) => (
            <Card key={h}>
              <h4 className="font-semibold text-ink">{h}</h4>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">{b}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        id="flags"
        title="Can MME tell which of its values are wrong?"
        lead="Only a little. Its warnings show where to look first. They do not replace a check."
        className="border-t border-rule"
      >
        <DataTable
          caption="60 values read by hand on 9 November 2026. No uncertainty is given."
          head={["Warning", "What it is", "Result on the 60 values"]}
          rows={[
            [<Kbd key="n">needs_check</Kbd>, "“yes” when MME doubts a value, with the reason", "flagged 4 of the 12 wrong values, and also 11 of the 39 right ones"],
            [<Kbd key="c">confidence</Kbd>, "a score from 0 to 1, not a probability", "0.66 on average for right values, 0.56 for wrong ones"],
          ]}
        />
        <p className="mt-5 max-w-3xl text-[0.95rem] leading-relaxed text-ink-2">
          So 8 of the 12 wrong values had no flag. <b className="text-ink">A value without a flag can be wrong.</b>
        </p>
      </Section>

      <Section
        id="verify"
        title="How to check values: the Verify tab"
        lead="Before you publish a value, compare a material with others, or choose what to make in the lab, look at the paper. The Verify tab puts each value beside the page it came from."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <ol className="list-decimal space-y-4 pl-5 text-[0.98rem] leading-relaxed text-ink-2 marker:font-medium marker:text-accent">
            <li>
              Open window <em>1 · Local extraction</em> or <em>2 · Web scraping</em>, then the <b className="text-ink">Verify</b> tab.
            </li>
            <li>
              Choose the property, and which values to see. <em>Every value</em> starts with those most worth a check.{" "}
              <em>Behind the top candidates</em> shows only the activation energies your ranking rests on.
            </li>
            <li>
              Read the sentence, marked on the page of the PDF. Ask: is the number right? Is it for <em>this</em> material? Are the
              temperature, the part of the sample and “measured” right too?
            </li>
            <li>
              Give your answer:
              <ul className="mt-2 space-y-1.5">
                <li><b className="text-ink">✓ Correct</b> (key <Kbd>c</Kbd>): everything shown is right, not only the number;</li>
                <li><b className="text-ink">✗ Wrong</b> (key <Kbd>w</Kbd>): the value must not be used;</li>
                <li><b className="text-ink">✎ Correct it…</b> (key <Kbd>e</Kbd>): put right what is wrong;</li>
                <li><b className="text-ink">↺ Undo</b> (key <Kbd>u</Kbd>): take your answer back.</li>
              </ul>
            </li>
          </ol>
          <div className="space-y-6">
            <Callout tone="good" title="Your checks are kept">
              They are saved in <Kbd>~/MoukhlijMatExtract/Verification/</Kbd>, outside the database. You can rebuild or delete the
              database without losing them.
            </Callout>
            <div>
              <p className="text-[0.95rem] leading-relaxed text-ink-2">
                The ranking and the datasets for machine learning leave out what you marked wrong and use what you corrected, for
                every property. To rank only the values you checked, however few each material has:
              </p>
              <CodeBlock className="mt-4" code="mme-rank --verified-only --all-values --open" />
            </div>
          </div>
        </div>
        <details className="mt-10 max-w-3xl rounded-[24px] bg-surface p-5 shadow-[var(--shadow)]">
          <summary className="cursor-pointer font-medium text-ink">Optional: ask an AI model for a second opinion</summary>
          <div className="mt-3 space-y-3 text-[0.95rem] leading-relaxed text-ink-2">
            <p>
              <em>AI opinion…</em>, in the Verify tab, lets a language model reread the sentence of a value and say whether it
              agrees. It is off until you turn it on. It needs the free program <a className={link} href="https://ollama.com">Ollama</a>{" "}
              and a model of 3 to 20 GB, which runs on your computer: no text of a paper is sent out.
            </p>
            <p>
              Use it to choose what to check first (<em>Values: the AI disagrees</em>), not instead of a check. It can be wrong,
              small models more often. MME counts how often it was right on the values you checked yourself: check at least 50
              before you rely on it. The project has not published an accuracy for it.
            </p>
          </div>
        </details>
        <div className="mt-10 max-w-3xl">
          <Callout tone="warn" title="Why important values must be checked against the paper">
            In the two rounds above, fewer than half of the records were fully right. A wrong record often looks normal: a real
            number, in the usual range, given to the wrong material. Only the paper shows the mistake. If a conclusion depends
            on a value, open the paper, whatever the program says about it.
          </Callout>
        </div>
      </Section>

      <Section
        id="measure"
        title="Measure it on your own papers"
        lead="Accuracy depends on the papers. MME can draw a random sample of yours, let you judge each value, and compute the scores with their uncertainty."
        className="border-t border-rule"
      >
        <div className="max-w-3xl">
          <CodeBlock
            title="mme-eval"
            code={`mme-eval sheet       # draws battery articles at random and makes a workbook to fill in
mme-eval score       # the scores, with 95 % intervals`}
          />
          <p className="mt-6 text-[0.95rem] leading-relaxed text-ink-2">
            More: <Link href="/docs/evaluation" className={link}>the evaluation guide</Link>,{" "}
            <Link href="/docs/evaluation-protocol" className={link}>the protocol of the planned benchmark</Link>, and{" "}
            <Link href="/docs/limitations" className={link}>every known limitation</Link>, the source of all figures on this page.
          </p>
        </div>
      </Section>
    </>
    </EnglishOnly>
  );
}
