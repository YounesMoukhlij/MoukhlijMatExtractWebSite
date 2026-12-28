import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Container, DataTable, Formula, Kbd, PageHeader } from "@/components/ui";
import { CodeBlock } from "@/components/CodeBlock";
import { Tabs } from "@/components/Tabs";
import { ExampleKitDownload } from "@/components/ExampleKit";
import { exampleCommands, papers, records } from "@/lib/demo";
import { installCommand, repoFile, site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/get-started", {
    title: "Your first results in 10 minutes",
    description:
      "Install MoukhlijMatExtract on macOS, Ubuntu or Windows, extract the values of two example papers, rank and classify the materials, and learn to read the result. No programming needed.",
  });
}

const link = "text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent";

function H2({ id, n, children }: { id: string; n: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 font-display text-3xl text-ink">
      <span className="mr-3 font-mono text-base text-accent">{n}</span>
      {children}
    </h2>
  );
}

const text = "text-[0.95rem] leading-relaxed text-ink-2";
const clone = `git clone ${site.repo}
cd MoukhlijMatExtract`;

/** What to install before MME, and MME itself, on each system. The commands are those of the project's README; on
    Windows, `py` is the launcher the python.org installer adds, where `python3` is often missing. */
const unix = { venv: "python3 -m venv .venv", enter: "source .venv/bin/activate" };
const systems = [
  {
    label: "macOS", ...unix,
    terminal: <>Open <b className="text-ink">Terminal</b>: press ⌘ and the space bar, type “Terminal”, press Enter.</>,
    python: <>Install Python 3.13 from <a className={link} href="https://www.python.org/downloads/">python.org</a>. It includes Tk.</>,
    code: `brew install tesseract          # reads scanned pages
brew install python-tk@3.13     # only if your Python comes from Homebrew`,
    after: <>These two commands use <a className={link} href="https://brew.sh">Homebrew</a>, a free installer for macOS.</>,
  },
  {
    label: "Ubuntu", ...unix,
    terminal: <>Open <b className="text-ink">Terminal</b>: press Ctrl + Alt + T.</>,
    python: <>Install Python 3.11, 3.12 or 3.13, if <Kbd>python3 --version</Kbd> shows an older one.</>,
    code: `sudo apt install tesseract-ocr  # reads scanned pages
sudo apt install python3-tk     # draws the windows
sudo apt install python3-venv   # makes the .venv folder of step 02`,
    after: null,
  },
  {
    label: "Windows", venv: "py -m venv .venv", enter: ".venv\\Scripts\\activate",
    terminal: <>Open <b className="text-ink">PowerShell</b>: press the Windows key, type “PowerShell”, press Enter.</>,
    python: <>Install Python 3.13 from <a className={link} href="https://www.python.org/downloads/">python.org</a>. It includes Tk.</>,
    code: null,
    after: <>Install Tesseract, which reads scanned pages, with this <a className={link} href="https://github.com/UB-Mannheim/tesseract/wiki">installer</a>.</>,
  },
];

/** Commands with their comments in one column. */
const annotated = (lines: [string, string][]) => {
  const width = Math.max(...lines.map(([command]) => command.length)) + 2;
  return lines.map(([command, comment]) => `${command.padEnd(width)}# ${comment}`).join("\n");
};
const install = (s: (typeof systems)[number]) =>
  annotated([
    [s.venv, "a folder for MME and its packages, once"],
    [s.enter, "enter it: again in each new terminal"],
    [site.pypiPublished ? installCommand : "pip install .", "MME and everything it needs"],
    ["python -m spacy download en_core_web_sm", "the English language model, once"],
  ]);

const inSource = `mme-local extract -i "$PWD/resources/examples/papers" -o "$PWD/resources/examples/output/database" --offline
mme-rank --source "$PWD/resources/examples/output/database" --out "$PWD/resources/examples/output/ranking" --all-values
mme-classify --source "$PWD/resources/examples/output/database" --out "$PWD/resources/examples/output/classes"`;

const row = records.find((r) => r.material === "Li6.25La3Zr2Fe0.25O12" && r.property === "Ea")!;
const fields: [string, string, string][] = [
  ["material_formula", row.material, "the material"],
  ["activation_energy_eV", String(row.value), "the value, always in eV"],
  ["transport_component", row.component, "bulk, grain boundary or total"],
  ["data_origin", row.origin, "measured (experimental) or computed (simulation)"],
  ["attribution", row.attribution, "the paper’s own result, or one it cites"],
  ["temperature", row.temperature, "the temperature the value belongs to"],
  ["page", String(row.page), "the page of the PDF"],
  ["source", "Table 3, row: 0.25 | column: E a (eV)", "the place on that page"],
  ["needs_check", row.needsCheck, "“yes”, with the reason, when MME doubts the value"],
];
const property = { Ea: ["activation energy", "eV"], σ: ["ionic conductivity", "S/cm"] } as const;

const parts = [
  {
    n: "1",
    title: "Extract your own PDFs",
    gui: "Copy your PDFs into ~/MoukhlijMatExtract/LocalExtraction/papers/, open 1 · Local extraction and press Start extraction. When it ends, a window gives the result; the Verify tab shows each value beside the page it was read from.",
    code: `mme-local                                   # the new PDFs of LocalExtraction/papers/
mme-local extract -i ~/Desktop/articles     # another folder
mme-local --domain cathode -i /path/to/pdfs -o LocalExtraction/output_cathode`,
  },
  {
    n: "2",
    title: "Find and extract papers from the web",
    gui: "Open 2 · Web scraping and give your contact e-mail. Press 2 · Search, review the Candidates, then 3 · Download and 4 · Extract; the Options can make each step follow the one before. 1 · Fetch DOIs, optional, first collects more papers for the same keywords. When a step ends, a window says how many papers were found, accepted, refused or not downloaded, and why. Search settings… edits the job file in a form. API keys… adds your keys: they are optional, nearly all free, and open many more papers.",
    code: `mme-web run --check               # test the network, the API keys and the folders
mme-web                           # search, download and extract, as the job file says
mme-web run --limit 50            # at most 50 papers in this run
mme-web run --job configs/cathode/cathode.yaml --output WebScraping/web_output_cathode`,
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
    gui: "Open 4 · Ranking and press Rank. Each mobile ion and transport component is ranked apart, with an HTML report. The ranking is strict by default: only materials with 3 values or more, from 2 papers or more. Untick Strict to rank every value in range.",
    code: `mme-rank --open                   # rank by activation energy, and open the report
mme-rank --all-values             # every value in range, for a small database
mme-rank --origin experimental --top 20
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
        title="Your first results in 10 minutes"
        lead="Install MME, give it two example papers, and read the values it finds. You copy a few commands; you do not need to program."
      />
      <Container className="py-14">
        <div className="mx-auto max-w-3xl space-y-16">
          <Callout tone="note" title="Really 10 minutes?">
            With Python already installed, steps 02 to 04 took nine and a half minutes on a Mac on 24 December 2026. Nine of them
            were downloads, so your time depends on your connection. The example itself ran in 17 seconds.
          </Callout>
          <section data-reveal>
            <H2 id="requirements" n="01">Prepare your computer</H2>
            <p className={`mt-4 ${text}`}>
              MME needs <b className="text-ink">Python 3.11, 3.12 or 3.13</b>. It also uses <b className="text-ink">Tesseract</b> to
              read scanned pages, and <b className="text-ink">Tk</b> to draw its windows. Choose your system:
            </p>
            <div className="mt-6">
              <Tabs
                label="Your system"
                group="system"
                tabs={systems.map((s) => ({
                  label: s.label,
                  content: (
                    <div className={`space-y-4 ${text}`}>
                      <p>{s.terminal} All the commands of this page go there. Copy, paste, press Enter.</p>
                      <p>{s.python}</p>
                      {s.code && <CodeBlock title={s.label} code={s.code} />}
                      {s.after && <p>{s.after}</p>}
                    </div>
                  ),
                }))}
              />
            </div>
          </section>

          <section data-reveal>
            <H2 id="install" n="02">Install MME</H2>
            {!site.pypiPublished && (
              <div className="mt-6">
                <Callout tone="note" title="Not on PyPI yet">
                  MME will be installed with <Kbd>pip install moukhlijmatextract</Kbd>. The package is not on PyPI yet, so that
                  command fails today. Until then, install MME from its source code, as below.
                </Callout>
              </div>
            )}
            {!site.pypiPublished && (
              <>
                <p className={`mt-6 ${text}`}>
                  First, download MME with <a className={link} href="https://git-scm.com/downloads">Git</a>. The two example papers
                  come with it.
                </p>
                <CodeBlock className="mt-4" title="download" code={clone} />
              </>
            )}
            <p className={`mt-6 ${text}`}>
              {site.pypiPublished ? "Then" : "Then, in the same terminal,"} install it. This is the longest step: it downloads several
              hundred megabytes, and takes about 1 GB of disk.
            </p>
            <div className="mt-4">
              <Tabs label="Your system" group="system" tabs={systems.map((s) => ({ label: s.label, content: <CodeBlock title="install" code={install(s)} /> }))} />
            </div>
            <CodeBlock className="mt-4" title="check the installation" code={`mme --version                  # MoukhlijMatExtract ${site.version} (mme)`} />
            {!site.pypiPublished && (
              <details className="mt-6 rounded-[24px] bg-surface p-5 shadow-[var(--shadow)]">
                <summary className="cursor-pointer font-medium text-ink">You do not have Git?</summary>
                <p className={`mt-3 ${text}`}>
                  Skip the download above. Create and enter the <Kbd>.venv</Kbd> folder as shown, then replace <Kbd>pip install .</Kbd> with
                  this command. For the example papers, use the zip file of step 03.
                </p>
                <CodeBlock className="mt-4" code={installCommand} />
              </details>
            )}
          </section>

          <section data-reveal>
            <H2 id="papers" n="03">Get the two example papers</H2>
            {site.pypiPublished ? (
              <>
                <p className={`mt-4 ${text}`}>
                  <Kbd>pip</Kbd> does not install them. Download them with <a className={link} href="https://git-scm.com/downloads">Git</a>:
                </p>
                <CodeBlock className="mt-4" code={clone} />
              </>
            ) : (
              <p className={`mt-4 ${text}`}>
                You already have them, in the folder <Kbd>resources/examples/papers</Kbd>. Stay in the folder{" "}
                <Kbd>MoukhlijMatExtract</Kbd> and go to step 04.
              </p>
            )}
            <p className={`mt-6 ${text}`}>
              <b className="text-ink">Without Git,</b> download this zip file and unzip it:
            </p>
            <div className="mt-4"><ExampleKitDownload /></div>
            <div className="mt-6 text-sm leading-relaxed text-muted">
              <p>
                Both papers are published under the{" "}
                <a className={link} href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a> licence (CC BY) and are
                included unchanged:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 ps-5">
                <li>
                  A. Sakuda, A. Yamauchi, S. Yubuchi, N. Kitamura, Y. Idemoto, A. Hayashi, M. Tatsumisago,{" "}
                  <i>{papers.argyrodite.title}</i>, {papers.argyrodite.journal} ({papers.argyrodite.year}).{" "}
                  <a className={link} href={`https://doi.org/${papers.argyrodite.doi}`}>doi:{papers.argyrodite.doi}</a>
                </li>
                <li>
                  R. Wagner, G. J. Redhammer, D. Rettenwander, G. Tippelt, A. Welzl, S. Taibl, J. Fleig, A. Franz, W. Lottermoser,
                  G. Amthauer, <i>{papers.garnet.title}</i>, {papers.garnet.journal} ({papers.garnet.year}).{" "}
                  <a className={link} href={`https://doi.org/${papers.garnet.doi}`}>doi:{papers.garnet.doi}</a>
                </li>
              </ul>
            </div>
          </section>

          <section data-reveal>
            <H2 id="try" n="04">Extract, rank, classify</H2>
            <p className={`mt-4 ${text}`}>
              Three commands, one after the other. The first reads the papers, the second ranks the materials, the third sorts them
              into families. Together they take about a minute.
            </p>
            <CodeBlock className="mt-6" title="with the folder from Git" code={inSource} />
            <details className="mt-4 rounded-[24px] bg-surface p-5 shadow-[var(--shadow)]">
              <summary className="cursor-pointer font-medium text-ink">With the zip file instead</summary>
              <p className={`mt-3 ${text}`}>Go to the unzipped folder in the terminal, then:</p>
              <CodeBlock className="mt-4" code={`cd mme-worked-example\n${exampleCommands}`} />
            </details>
            <p className={`mt-4 ${text}`}>
              <Kbd>--offline</Kbd> means that MME does not look up the papers’ titles and authors online. <Kbd>$PWD</Kbd> stands
              for the folder you are in; keep it, because MME needs the full path. <Kbd>--all-values</Kbd> ranks every value: by
              default MME ranks only the materials with 3 values or more from 2 papers or more, and two papers give none.
            </p>
          </section>

          <section data-reveal>
            <H2 id="read" n="05">Read one row</H2>
            <p className={`mt-4 ${text}`}>
              Open <Kbd>activation_energy.csv</Kbd>, in the folder <Kbd>output/database</Kbd> of the examples, with Excel or
              LibreOffice. Each row is one value. Here is one, with some columns left out:
            </p>
            <div className="mt-6">
              <DataTable
                head={["Column", "What it says", "What it means"]}
                rows={fields.map(([column, value, meaning]) => [<Kbd key="c">{column}</Kbd>, <span key="v" className="text-ink">{value}</span>, meaning])}
              />
            </div>
            <p className={`mt-5 ${text}`}>
              In words: <i>the paper reports a measured activation energy of 0.28 eV for the bulk of{" "}
              <Formula>{row.material}</Formula>; you will find it on page 7, in Table 3.</i> Open the PDF at that page and compare: this
              is how you check any value.
            </p>
          </section>

          <section data-reveal>
            <H2 id="compare" n="06">Compare with the expected values</H2>
            <p className={`mt-4 ${text}`}>
              The file <Kbd>expected_values.csv</Kbd>, beside the example papers, lists the {records.length} values of
              version {site.version}. You should get the same ones in <Kbd>activation_energy.csv</Kbd> and{" "}
              <Kbd>ionic_conductivity.csv</Kbd>:
            </p>
            <div className="mt-6">
              <DataTable
                head={["Material", "Property", "Value", "Page", ""]}
                rows={records.map((r, i) => [
                  <Formula key={i}>{r.material}</Formula>,
                  property[r.property][0],
                  `${r.value} ${property[r.property][1]}`,
                  r.page,
                  r.note?.verdict === "wrong" ? <span key="w" className="text-bad">wrong material</span> : "",
                ])}
              />
            </div>
            <div className="mt-6">
              <Callout tone="warn" title="What the program gives, not a corrected answer">
                This list tells you that your installation works. It does not say that every value is right: two of the{" "}
                {records.length} are given to the wrong material. <Link href="/#example" className={link}>See why</Link>, and{" "}
                <Link href="/validation" className={link}>how accurate MME is</Link>.
              </Callout>
            </div>
          </section>

          <section data-reveal>
            <H2 id="open" n="07">Next: the windows and your own PDFs</H2>
            <p className={`mt-4 ${text}`}>You can now leave the commands. This one opens the main window:</p>
            <CodeBlock className="mt-4" code="mme-gui" />
            <p className={`mt-4 ${text}`}>
              To open it later without a terminal, run <Kbd>mme-gui --install-app</Kbd> once. It adds MME, with its icon, to the
              Applications folder (macOS), the Start menu and the Desktop (Windows) or the applications (Ubuntu).
            </p>
            <ol className={`mt-5 list-decimal space-y-2 ps-5 marker:text-muted ${text}`}>
              <li>On its first start, MME offers to create its folder, <Kbd>~/MoukhlijMatExtract</Kbd>, in your home folder. Accept.</li>
              <li>Copy your PDFs into <Kbd>LocalExtraction/papers/</Kbd>, inside that folder. MME never changes or deletes them.</li>
              <li>In the main window, open <em>1 · Local extraction</em> and press <em>Start extraction</em>.</li>
              <li>Open the <em>Verify</em> tab to <Link href="/validation#verify" className={link}>check the values against the papers</Link>.</li>
            </ol>
            <div className="mt-6">
              <Callout tone="note" title="Before a step of several hours">
                <ul className="list-disc space-y-1.5 ps-5">
                  <li>Leave the laptop open and plugged in. MME keeps it awake, but a closed lid or an empty battery can stop the step.</li>
                  <li>
                    Close the result files in Excel or LibreOffice. On Windows, MME cannot replace an open file: it waits 10 minutes,
                    then gives up that save.
                  </li>
                  <li>On Windows, pause Windows Update: it can restart the computer. A step started again goes on from what was saved.</li>
                  <li>Open MME once: two copies on the same job can spoil its results.</li>
                </ul>
                <p className="mt-3">
                  The button <em>Good to know</em> of the main window says this too, and warns when something is missing on your computer.
                </p>
              </Callout>
            </div>
            <p className={`mt-6 ${text}`}>Everything is kept in that one folder:</p>
            <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-[20px] bg-surface p-4 font-mono text-[0.78rem] leading-[1.7] text-ink-2 shadow-[var(--shadow)]">{`~/MoukhlijMatExtract/
├── configs/                     job files of the web search: electrolyte/, cathode/, anode/ (yours to edit)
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
            <H2 id="troubleshooting" n="08">If something fails</H2>
            <div className="mt-6">
              <DataTable
                head={["What you see", "What to do"]}
                rows={[
                  [<Kbd key="1">command not found: mme-…</Kbd>, <>enter the <Kbd>.venv</Kbd> folder again: the second command of step 02, from the same folder</>],
                  ...(site.pypiPublished ? [] : [[<Kbd key="0">No matching distribution found for moukhlijmatextract</Kbd>, "the package is not on PyPI yet: install it as in step 02"]]),
                  [<Kbd key="2">Can&apos;t find model &apos;en_core_web_sm&apos;</Kbd>, <Kbd key="2b">python -m spacy download en_core_web_sm</Kbd>],
                  ["The ranking is empty: “none of the values read passes the filters”", <>the ranking is strict by default: add <Kbd>--all-values</Kbd>, or untick <em>Strict</em> in the window</>],
                  ["PowerShell refuses to run “activate”", <>Windows blocks scripts by default: see the note in <a className={link} href="https://docs.python.org/3/library/venv.html#how-venvs-work">Python’s own documentation</a></>],
                  ["Scanned PDFs give no values", "install Tesseract (step 01)"],
                  ["No window opens, or “No module named _tkinter”", "install Tk (step 01), then make the .venv folder again; the commands work without Tk"],
                  [<Kbd key="5">no database to classify</Kbd>, <>extract first, or give the folder of a database with <Kbd>--source</Kbd></>],
                  ["The web search finds few papers", <>run <Kbd>mme-web run --check</Kbd>; free API keys help (<em>API keys…</em> in the window)</>],
                  ["MME stops with an error", <>send the report it saved, in <Kbd>~/MoukhlijMatExtract/logs/</Kbd>, with a <a className={link} href={`${site.repo}/issues`}>GitHub issue</a>. It never holds an API key</>],
                ]}
              />
            </div>
          </section>

          <section data-reveal>
            <H2 id="parts" n="09">Going further: the five parts</H2>
            <p className={`mt-4 ${text}`}>Each part has its window, and a command with the same options.</p>
            <div className="mt-8 space-y-10">
              {parts.map((p) => (
                <div key={p.n} data-reveal className="rounded-[24px] bg-surface p-6 shadow-[var(--shadow)]">
                  <h3 className="font-display text-2xl text-ink">
                    <span className="mr-2 text-muted">{p.n} ·</span>
                    {p.title}
                  </h3>
                  <p className={`mt-3 ${text}`}>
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
            <H2 id="reproduce" n="10">To repeat a published result</H2>
            <div className={`mt-4 space-y-3 ${text}`}>
              <p>
                Use the same version of MME. It reads every paper with one language model, <Kbd>en_core_web_sm</Kbd>, and does not
                start an extraction without it, so the same PDFs give the same values on every computer. Each paper records the
                version of MME and of the model it was read with.
              </p>
              {site.pypiPublished && <p>To install one exact version: <Kbd>pip install moukhlijmatextract=={site.version}</Kbd>.</p>}
              <p>
                On macOS and Linux, <Kbd>make install-locked</Kbd>, in the folder from Git, installs the exact packages of{" "}
                <a className={link} href={repoFile("requirements.lock")}>requirements.lock</a>, and <Kbd>make demo</Kbd> runs step 04.
              </p>
            </div>
          </section>

          <div className="rounded-[24px] bg-surface p-6 shadow-[var(--shadow)]">
            <p className="font-display text-xl text-ink">Read more</p>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li><Link className={link} href="/docs/manual">The manual</Link> <span className="text-muted">— every step, for electrolytes, cathodes and anodes</span></li>
              <li><Link className={link} href="/docs/commands">The command reference</Link> <span className="text-muted">— every option of every command</span></li>
              <li><Link className={link} href="/docs/data-dictionary">The data dictionary</Link> <span className="text-muted">— every column of every table</span></li>
              <li><Link className={link} href="/laboratories">For laboratories</Link> <span className="text-muted">— what goes online, where files are kept, the licence</span></li>
            </ul>
          </div>
        </div>
      </Container>
    </>
    </EnglishOnly>
  );
}
