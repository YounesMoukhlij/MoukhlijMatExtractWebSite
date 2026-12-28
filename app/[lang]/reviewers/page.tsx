import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Container, DataTable, Kbd, PageHeader } from "@/components/ui";
import { CodeBlock } from "@/components/CodeBlock";
import { facts, installCommand, site } from "@/lib/site";
import { ExampleKitDownload } from "@/components/ExampleKit";
import { exampleCommands } from "@/lib/demo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/reviewers", {
    title: "For reviewers",
    description:
      "A reviewer's path through MoukhlijMatExtract in about twenty minutes: install, run the worked example, run the tests, trace a value to its sentence, read how a result was made, and measure the accuracy.",
  });
}

const steps = [
  {
    id: "install",
    time: "5 min",
    title: "Install MME",
    body: (
      <>
        Python 3.11 or newer and Tesseract OCR are needed; Tk for the windows. One <Kbd>pip install</Kbd> gives the main
        window and every command; on first start, MME makes <Kbd>~/MoukhlijMatExtract</Kbd> with the job files and the
        documents.{" "}
        {site.pypiPublished ? (
          <>To match the version of a published result, pin it: <Kbd>moukhlijmatextract=={site.version}</Kbd>.</>
        ) : (
          <>The package is not on PyPI yet, so this command installs the current source code from GitHub.</>
        )}
      </>
    ),
    code: `python3 -m venv mme-env && source mme-env/bin/activate
${installCommand}
python -m spacy download en_core_web_sm
mme --version                # MoukhlijMatExtract ${site.version} (mme)`,
  },
  {
    id: "demo",
    time: "2 min",
    title: "Run the worked example",
    body: (
      <>
        Download two open-access papers (CC BY) and the values MME extracts from them, then take them through
        extraction, ranking and classification, offline. Version {site.version} gives the 11 values of{" "}
        <Kbd>expected_values.csv</Kbd> — the program’s output, errors included, not a corrected answer.{" "}
        <Kbd>--all-values</Kbd> is needed here: by default the ranking keeps only materials with three values from two papers.{" "}
        <Link href="/#example" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">See them</Link>.
      </>
    ),
    kit: true,
    code: `cd mme-worked-example
${exampleCommands}`,
  },
  {
    id: "tests",
    time: "5 min · source code",
    title: "Run the test suite",
    body: (
      <>
        {facts.tests} tests over the five parts, the evaluation and the windows; they come with the source
        code, not the package. They also run on every push, on Linux, macOS and Windows, and a separate job installs the
        built wheel in a clean environment and runs every command — what a pip user gets.
      </>
    ),
    code: `git clone ${site.repo}.git && cd MoukhlijMatExtract
make install                 # or: make install-locked  (the exact versions, requirements.lock)
make test                    # python -m pytest, several minutes
make demo                    # the worked example, from resources/examples/`,
  },
  {
    id: "trace",
    time: "3 min",
    title: "Trace any value to its sentence",
    body: (
      <>
        Open <Kbd>database.xlsx</Kbd>, or press <em>Results…</em> in any window. Every value has its <Kbd>page</Kbd>,{" "}
        <Kbd>source</Kbd> (table row and column, or text), <Kbd>sentence</Kbd>, <Kbd>basis</Kbd> and the paper’s title and
        DOI, with a button to open it. Filter <Kbd>needs_check</Kbd> on “yes” to see the values the program itself
        doubts. The <em>Verify</em> tab shows each value beside its PDF page, the sentence marked.
      </>
    ),
  },
  {
    id: "reproduce",
    time: "2 min",
    title: "Read how a result was made",
    body: (
      <>
        Every run appends to <Kbd>run_manifest.json</Kbd> in its results folder: the command and settings, the software
        version (and, run from the source, the git commit and whether there were uncommitted changes), the language
        model, Tesseract, Python and package versions, the counts, and the rows and SHA-256 of every file it left. <Kbd>papers.csv</Kbd> records the
        version and model that read each paper.
      </>
    ),
    manifest: true,
  },
  {
    id: "measure",
    time: "your call",
    title: "Measure the accuracy yourself",
    body: (
      <>
        Draw papers at random (from a web database, only the articles about batteries; <Kbd>--any-subject</Kbd> draws from all),
        mark each value, and score: precision, recall and F1, overall and field by
        field, with bootstrap intervals, and Cohen’s kappa between two annotators.{" "}
        <Link href="/validation" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">What was measured so far</Link>.
      </>
    ),
    code: `mme-eval sheet --papers 20 --seed 3     # a workbook to annotate
mme-eval score                          # -> Evaluation/scores/report.md`,
  },
  {
    id: "limits",
    time: "5 min",
    title: "Read the known limitations",
    body: (
      <>
        Written for users of the data and for reviewers: recall against curated databases, values only in figures,
        compositions, units, components, confidence — each with its measurement.{" "}
        <Link href="/docs/limitations" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">docs/LIMITATIONS.md</Link>.
      </>
    ),
  },
];

const manifest = `{
  "part": "extraction",
  "status": "finished",
  "seconds": 4.5,
  "command": "mme-local extract -i …/resources/examples/papers -o … --offline",
  "settings": { "workers": 4, "metadata_lookup": false, "domain": "electrolyte" },
  "environment": {
    "software": "MoukhlijMatExtract 1.0.0",
    "python": "3.13.12",
    "language_model": "en_core_web_sm 3.8.0",
    "tesseract": "5.5.3",
    "packages": { "spacy": "3.8.16", "PyMuPDF": "2.0", "pymatgen": "2026.10.24", … },
    "git": { "commit": "4a95a49…", "uncommitted_changes": false }
  },
  "counts": { "pdfs_new": 2, "papers_added": 2 },
  "outputs": {
    "activation_energy.csv": { "rows": 4, "sha256": "831f553e…" },
    …
  }
}`;

const claims: [string, React.ReactNode][] = [
  ["Extracts activation energies, conductivities and diffusion coefficients", <>run the <Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="#demo">worked example</Link>; compare with <Kbd>expected_values.csv</Kbd></>],
  ["Every value is traceable to its source", <>columns <Kbd>page</Kbd>, <Kbd>source</Kbd>, <Kbd>sentence</Kbd>, <Kbd>basis</Kbd> of any quantity table</>],
  ["Accuracy is measured", <><Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/limitations">LIMITATIONS.md</Link> §§ 1–2; <Kbd>mme-eval</Kbd></>],
  ["Results are reproducible", <><Kbd>run_manifest.json</Kbd>, <Kbd>extracted_with</Kbd> in <Kbd>papers.csv</Kbd>, {site.pypiPublished && "a pinned version on PyPI, "}<Kbd>requirements.lock</Kbd></>],
  ["Only legal copies are used", <>the source, license and retrieval date of each paper in <Kbd>papers.csv</Kbd>, and in the record beside each PDF</>],
  ["A ranked material rests on several papers", <>by default, 3 values or more from 2 papers or more, of one kind of energy: columns <Kbd>evidence</Kbd> and the numbers of values and papers</>],
  ["Rankings carry their uncertainty", <>columns <Kbd>rank_95</Kbd>, <Kbd>p_top10</Kbd>, <Kbd>evidence</Kbd> of the ranking tables</>],
  ["It works on Linux, macOS and Windows", <>the CI workflow, <Kbd>.github/workflows/tests.yml</Kbd></>],
  ["The evaluation is not tuned to its test set", <><Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/evaluation-protocol">EVALUATION_PROTOCOL.md</Link>: held-out papers, fixed seed, written before the draw</>],
];

const faq: [string, React.ReactNode][] = [
  ["Does it use a large language model or a cloud service?", "Not to extract. Extraction is rule-based, with spaCy for sentence parsing and pymatgen for compositions, and it runs on the user’s computer. One option, off by default, asks a language model for a second opinion on a value in the Verify tab. That model also runs on the user’s computer (Ollama), so no text of a paper is sent out, and its opinion never changes a value, a check, the ranking or a dataset. No cloud service is used."],
  ["Does it need the internet?", <>Not for your own PDFs: <Kbd>--offline</Kbd> leaves out the metadata lookup, and the worked example runs offline. The web search does.</>],
  ["Where do the downloaded papers come from?", "Open-access copies and, with the user’s institutional subscription, publishers’ text-and-data-mining APIs. Never from shadow libraries."],
  ["Will it change or delete my files?", <>It never deletes your input PDFs. <em>Delete outputs…</em> moves only what a part wrote to the Trash, from where it can be restored.</>],
  ["Is it deterministic?", "Given the same PDFs, version and language model, yes: draws and resamplings use fixed seeds. No extraction starts without its one language model, en_core_web_sm, and the version each paper was read with is recorded."],
  ["How is the extracted data licensed?", "The software is AGPL-3.0. The data are not covered by it: text quoted from a paper keeps that paper’s own license, recorded in papers.csv. Check it before sharing the sentences of a database."],
];

export default async function ReviewersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="For reviewers"
        title="Check MME in about twenty minutes"
        lead="A path through the project for a reviewer of the software or of work that uses it. Each step says how long it takes and what it should show. Nothing needs to be taken on trust."
      >
        <div className="mt-8 max-w-3xl">
          <Callout tone="note" title="The complete manual">
            <Link href="/docs/manual" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">docs/MANUAL.md</Link> covers installing, every step
            for electrolytes, cathodes and anodes, the outputs, measuring the accuracy and reproducing a result.
          </Callout>
        </div>
      </PageHeader>

      <Container className="py-16">
        <ol className="relative space-y-12 border-l border-rule pl-8 sm:pl-12">
          {steps.map((s, i) => (
            <li key={s.id} id={s.id} data-reveal className="relative scroll-mt-24">
              <span className="absolute -left-[2.85rem] top-0 flex h-9 w-9 items-center justify-center rounded-full border border-rule-strong bg-surface font-mono text-sm text-ink sm:-left-[4.1rem]">
                {i + 1}
              </span>
              <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">{s.time}</p>
                  <h2 className="mt-1.5 font-display text-2xl text-ink sm:text-[1.7rem]">{s.title}</h2>
                  <p className="mt-3 text-[0.96rem] leading-relaxed text-ink-2">{s.body}</p>
                </div>
                <div className="min-w-0 space-y-4">
                  {s.kit && <ExampleKitDownload />}
                  {s.code && <CodeBlock code={s.code} />}
                  {s.manifest && (
                    <div className="overflow-hidden rounded-[20px] bg-surface shadow-[var(--shadow)]">
                      <p className="border-b border-rule px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-muted">
                        run_manifest.json · one run, abridged
                      </p>
                      <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[0.76rem] leading-[1.7] text-ink-2">{manifest}</pre>
                      <p className="border-t border-rule px-4 py-2.5 text-xs leading-relaxed text-muted">
                        A real run of the worked example with version 1.0.0, on 24 December 2026, from a clean commit. For a
                        published result, <Kbd>uncommitted_changes</Kbd> must be <Kbd>false</Kbd>.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Container>

      <Container className="pb-8">
        <h2 className="font-display text-3xl text-ink">Claims, and where to check them</h2>
        <p className="mt-3 max-w-2xl text-ink-2">Each claim made on this site, with the file or command that verifies it.</p>
        <div className="mt-8">
          <DataTable head={["Claim", "Evidence"]} rows={claims.map(([c, e]) => [<span key={c} className="text-ink">{c}</span>, e])} />
        </div>
      </Container>

      <Container className="py-16">
        <h2 className="font-display text-3xl text-ink">Questions reviewers ask</h2>
        <dl className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-semibold text-ink">{q}</dt>
              <dd className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">{a}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </>
    </EnglishOnly>
  );
}
