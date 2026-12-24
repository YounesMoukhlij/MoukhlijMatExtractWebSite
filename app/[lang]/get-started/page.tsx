import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Container, DataTable, Kbd, PageHeader } from "@/components/ui";
import { CodeBlock } from "@/components/CodeBlock";
import { Tabs } from "@/components/Tabs";
import { ExampleKitDownload } from "@/components/ExampleKit";
import { exampleCommands } from "@/lib/demo";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/get-started", {
    title: "Get started",
    description:
      "Install MoukhlijMatExtract, open the main window, and run each of its five parts — from the window or the terminal.",
  });
}

function H2({ id, n, children }: { id: string; n: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 font-display text-3xl text-ink">
      <span className="mr-3 font-mono text-base text-accent">{n}</span>
      {children}
    </h2>
  );
}

const withPip = `python3 -m venv mme-env                  # a virtual environment, once
source mme-env/bin/activate               # Windows: mme-env\\Scripts\\activate
pip install moukhlijmatextract            # MME and everything it needs
python -m spacy download en_core_web_sm   # the English language model, once`;

const fromSource = `git clone ${site.repo}.git
cd MoukhlijMatExtract
make install                              # .venv/, the packages, the mme-* commands, the language model
make install-locked                       # instead: the exact versions of requirements.lock`;

const parts = [
  {
    n: "1",
    title: "Extract your own PDFs",
    gui: "Copy your PDFs into ~/MoukhlijMatExtract/LocalExtraction/papers/, open 1 · Local extraction and press Start extraction. Values arrive in the Activation energies tab.",
    code: `mme-local                                   # the new PDFs of LocalExtraction/papers/
mme-local extract -i ~/Desktop/articles     # another folder
mme-local --domain cathode -i /path/to/pdfs -o LocalExtraction/output_cathode`,
  },
  {
    n: "2",
    title: "Find and extract papers from the web",
    gui: "Open 2 · Web scraping and give your contact e-mail. Press Search, review the Candidates, then Download (tick “then extract them”). Search settings… edits the job file in a form; API keys… adds optional keys.",
    code: `mme-web run --check               # test the network, the API keys and the folders
mme-web                           # search, download and extract, as the job file says
mme-web run --limit 50            # at most 50 papers in this run
mme-web run --job configs/cathode.yaml --output WebScraping/web_output_cathode`,
  },
  {
    n: "3",
    title: "Classify the materials",
    gui: "Open 3 · Classification and press Classify. One database per crystal family and per chemical family.",
    code: `mme-classify                      # every database -> Classification/by_property/`,
  },
  {
    n: "4",
    title: "Rank the materials",
    gui: "Open 4 · Ranking and press Rank. Each mobile ion and transport component is ranked apart; the HTML report opens in the browser.",
    code: `mme-rank --open                   # rank by activation energy, and open the report
mme-rank --kind arrhenius --origin experimental --top 20
mme-rank --rank-by ionic-conductivity                     # by conductivity at room temperature
mme-rank --source ~/MoukhlijMatExtract/Classification/by_property/crystal_structure/garnet/all_values`,
  },
  {
    n: "5",
    title: "Make a dataset for machine learning",
    gui: "Open 5 · ML datasets, choose the family, the property, the component and the origin — each choice shows how many values it keeps — and press Generate the dataset for ML.",
    code: `mme-ml-export --list              # the families and their values
mme-ml-export --family garnet --target Ea --component bulk --origin experimental`,
  },
];

export default async function GetStartedPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Get started"
        title="Install, open, extract"
        lead="MME is a Python package on PyPI, with one main window and nine terminal commands. Install it with pip; then type mme-gui in any terminal, from any folder."
      />
      <Container className="py-14">
        <div className="mx-auto max-w-3xl space-y-16">
          <section data-reveal>
            <H2 id="requirements" n="01">What you need first</H2>
            <div className="mt-6">
              <DataTable
                head={["Requirement", "Why", "How to get it"]}
                rows={[
                  [<b key="p" className="text-ink">Python 3.11+</b>, "runs MME", <a key="pl" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="https://www.python.org/downloads/">python.org</a>],
                  [<b key="t" className="text-ink">Tesseract OCR</b>, "reads scanned or image-only PDFs", <span key="tl">macOS <Kbd>brew install tesseract</Kbd> · Ubuntu <Kbd>sudo apt install tesseract-ocr</Kbd> · Windows <a className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="https://github.com/UB-Mannheim/tesseract/wiki">installer</a></span>],
                  [<b key="k" className="text-ink">Tk</b>, "draws the windows; the terminal commands work without it", <span key="kl">included with python.org installers · Homebrew <Kbd>brew install python-tk@3.13</Kbd> · Ubuntu <Kbd>sudo apt install python3-tk</Kbd></span>],
                ]}
              />
            </div>
          </section>

          <section data-reveal>
            <H2 id="install" n="02">Install with pip</H2>
            <p className="mt-4 text-ink-2">
              MME is published on PyPI as <Kbd>moukhlijmatextract</Kbd>. One install gives the main window, every
              command, and on first start the job files and the documents in <Kbd>~/MoukhlijMatExtract</Kbd>.
            </p>
            {!site.pypiPublished && (
              <div className="mt-6">
                <Callout tone="warn" title="Not on PyPI yet">
                  The package is prepared for PyPI but not yet published there. Until it is, install from the source code
                  (below).
                </Callout>
              </div>
            )}
            <CodeBlock className="mt-6" title="install" code={withPip} />
            <CodeBlock className="mt-4" title="check the installation" code={`mme --version                  # MoukhlijMatExtract ${site.version} (mme)
mme help                       # every command at a glance`} />
            <div className="mt-6 space-y-3 text-[0.95rem] leading-relaxed text-ink-2">
              <p>
                <b className="text-ink">Work inside the virtual environment.</b> In each new terminal, enter it again with{" "}
                <Kbd>source mme-env/bin/activate</Kbd> before running MME. To update: <Kbd>pip install -U moukhlijmatextract</Kbd>.
              </p>
              <p>
                <b className="text-ink">The language model changes which values are found.</b> MME uses scispaCy’s{" "}
                <Kbd>en_core_sci_sm</Kbd> when it is installed, else <Kbd>en_core_web_sm</Kbd>, else a plain sentence splitter
                (which ties fewer values to their material, and says so). Every paper records the model it was read with; to
                reproduce a published result, install the same model and the same version of MME
                (<Kbd>pip install moukhlijmatextract=={site.version}</Kbd>).
              </p>
            </div>
            <details className="mt-8 rounded-[24px] bg-surface shadow-[var(--shadow)] p-5">
              <summary className="cursor-pointer font-medium text-ink">From the source code — for developers and contributors</summary>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
                The source gives the same commands, plus the <Kbd>make</Kbd> shortcuts, the test suite and the exact
                environment of the published results (<Kbd>requirements.lock</Kbd>). On macOS and Linux:
              </p>
              <CodeBlock className="mt-4" code={fromSource} />
              <p className="mt-3 text-sm text-muted">
                Without <Kbd>make</Kbd> (Windows): create a virtual environment, then <Kbd>pip install -r requirements.txt</Kbd>,{" "}
                <Kbd>pip install -e .</Kbd> and <Kbd>python -m spacy download en_core_web_sm</Kbd>.
              </p>
            </details>
          </section>

          <section data-reveal>
            <H2 id="try" n="03">Try it on two example papers</H2>
            <p className="mt-4 text-ink-2">
              With no network and no papers of your own: download two open-access papers and the values MME
              extracts from them, then take them through extraction, classification and ranking — about a minute.
            </p>
            <div className="mt-6">
              <ExampleKitDownload />
            </div>
            <p className="mt-6 text-[0.95rem] text-ink-2">Unzip it, and from inside the folder:</p>
            <CodeBlock className="mt-3" code={`cd mme-worked-example\n${exampleCommands}`} />
            <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-2">
              MME works from <Kbd>~/MoukhlijMatExtract</Kbd>, so a relative path would be read from there: <Kbd>$PWD/</Kbd>{" "}
              gives the full path (in PowerShell too). The values in <Kbd>output/database/activation_energy.csv</Kbd> and{" "}
              <Kbd>ionic_conductivity.csv</Kbd> should match the 11 of <Kbd>expected_values.csv</Kbd> —{" "}
              <Link href="/#example" className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent">including the two it gets wrong</Link>.
            </p>
            <p className="mt-3 text-sm text-muted">
              From the source code, <Kbd>make demo</Kbd> does the same with the copy in <Kbd>resources/examples/</Kbd>.
            </p>
          </section>

          <section data-reveal>
            <H2 id="open" n="04">Open the main window</H2>
            <CodeBlock className="mt-6" code="mme-gui" />
            <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-2">
              On its first start, the window offers to create <Kbd>~/MoukhlijMatExtract</Kbd>, with every job file and every
              document. It shows one card per part, each with <em>Open</em>, <em>Results…</em> and <em>Delete outputs…</em>.{" "}
              <em>☰ Manual</em> lists every command and option, with a search box. Every part works inside that one folder,
              whatever folder you start from:
            </p>
            <pre tabIndex={0} className="mt-5 overflow-x-auto rounded-[20px] bg-surface shadow-[var(--shadow)] p-4 font-mono text-[0.78rem] leading-[1.7] text-ink-2">{`~/MoukhlijMatExtract/
├── configs/                     job files of the web search (yours to edit)
├── docs/                        the manual, commands, data dictionary, limitations
├── LocalExtraction/papers/      ← put your own PDFs here
├── LocalExtraction/local_output/   database of part 1
├── WebScraping/papers/          PDFs downloaded by part 2
├── WebScraping/web_output/      database of part 2
├── Classification/by_property/  the families (part 3)
├── SelectingTopMaterial/results/   the ranking (part 4)
├── Ready for ML/                the datasets for machine learning (part 5)
└── Evaluation/                  annotation workbooks and scores`}</pre>
          </section>

          <section data-reveal>
            <H2 id="parts" n="05">The five parts</H2>
            <p className="mt-4 text-ink-2">Each from its window, or from the terminal with the same options.</p>
            <div className="mt-8 space-y-10">
              {parts.map((p) => (
                <div key={p.n} data-reveal className="rounded-[24px] bg-surface shadow-[var(--shadow)] p-6">
                  <h3 className="font-display text-2xl text-ink">
                    <span className="mr-2 text-muted">{p.n} ·</span>
                    {p.title}
                  </h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
                    <span className="font-medium text-ink">In the window. </span>
                    {p.gui}
                  </p>
                  <CodeBlock className="mt-5" title="in the terminal" code={p.code} />
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              Running a part again never redoes finished work: an extracted PDF, a recent search, an unchanged ranking are
              skipped, and say so. <Kbd>--rebuild</Kbd>, <Kbd>--refresh</Kbd> and <Kbd>--force</Kbd> redo them.
            </p>
          </section>

          <section data-reveal>
            <H2 id="troubleshooting" n="06">Troubleshooting</H2>
            <div className="mt-6">
              <DataTable
                head={["Problem", "Fix"]}
                rows={[
                  [<Kbd key="1">mme-…: command not found</Kbd>, <>enter the venv: <Kbd>source .venv/bin/activate</Kbd></>],
                  [<Kbd key="2">Can't find model 'en_core_web_sm'</Kbd>, <Kbd key="2b">python -m spacy download en_core_web_sm</Kbd>],
                  ["scanned PDFs give no values", "install Tesseract"],
                  [<Kbd key="4">No module named '_tkinter'</Kbd>, "install Tk, then create the venv again"],
                  [<Kbd key="5">no database to classify</Kbd>, <>run part 1 or 2 first, or name one with <Kbd>--source DIR</Kbd></>],
                  ["the web search finds few papers", <>add free API keys (<em>API keys…</em>), or run <Kbd>mme-web run --check</Kbd></>],
                  ["few papers have a free copy", "set your own academic e-mail (Unpaywall refuses made-up ones); add the Elsevier and Wiley keys, or work from your university’s network"],
                ]}
              />
            </div>
          </section>

          <div className="rounded-[24px] bg-surface shadow-[var(--shadow)]-2 p-6">
            <p className="font-display text-xl text-ink">Going further</p>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li><Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/manual">The manual</Link> <span className="text-muted">— every step, for electrolytes, cathodes and anodes</span></li>
              <li><Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/commands">The command reference</Link> <span className="text-muted">— every option of every command</span></li>
              <li><Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/data-dictionary">The data dictionary</Link> <span className="text-muted">— every column of every table</span></li>
            </ul>
          </div>
        </div>
      </Container>
    </>
    </EnglishOnly>
  );
}
