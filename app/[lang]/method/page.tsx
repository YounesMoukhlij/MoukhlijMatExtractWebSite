import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Card, DataTable, Figure, Kbd, PageHeader, Section } from "@/components/ui";
import { PipelineDiagram } from "@/components/figures";
import { CodeBlock } from "@/components/CodeBlock";
import { facts } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/method", {
    title: "Method",
    description:
      "How MoukhlijMatExtract reads papers, ties each value to its material, labels what kind of quantity it is, ranks materials with rank intervals and classifies them by structure.",
  });
}

const searchSources = [
  "OpenAlex", "arXiv", "Crossref", "Semantic Scholar", "Europe PMC", "OpenAIRE", "DOAJ", "CORE", "Springer Nature",
  "J-STAGE", "DataCite", "Zenodo", "figshare", "OSF", "PLOS", "BASE", "Dimensions", "The Lens", "Scopus",
  "Web of Science", "IEEE Xplore", "NASA ADS", "NASA NTRS", "LA Referencia", "theses.fr",
];

export default async function MethodPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Method"
        title="From a PDF to a ranked, classified database"
        lead={`A rule-based pipeline that runs on a laptop: no cloud service and no language-model API. Each step is described here as it is implemented, with the choices it makes and what it does when it cannot be sure.`}
      />

      <Section number="1" title="Overview">
        <Figure number="1" caption="The four parts. A database written by part 1 or 2 has one CSV per quantity, an Excel workbook and a JSON file, and a run manifest of how it was made.">
          <PipelineDiagram />
        </Figure>
        <div className="mt-8">
          <DataTable
            head={["#", "Part", "Command", "Reads", "Writes"]}
            rows={[
              ["1", <b key="p1" className="whitespace-nowrap text-ink">Local extraction</b>, <Kbd key="k1">mme-local</Kbd>, "your PDFs", "a database: one CSV per quantity, database.xlsx, database.json"],
              ["2", <b key="p2" className="whitespace-nowrap text-ink">Web scraping</b>, <Kbd key="k2">mme-web</Kbd>, "the keywords of a job file", "the legal open-access copies it finds, and a database of the same form"],
              ["3", <b key="p3" className="whitespace-nowrap text-ink">Ranking</b>, <Kbd key="k3">mme-rank</Kbd>, "the databases of parts 1 and 2", "materials ranked by activation energy, per component, and an HTML report"],
              ["4", <b key="p4" className="whitespace-nowrap text-ink">Classification</b>, <Kbd key="k4">mme-classify</Kbd>, "the databases of parts 1 and 2", "one database per crystal-structure type and per structure family"],
            ]}
          />
        </div>
      </Section>

      <Section
        id="reading"
        number="2"
        title="Reading a paper"
        lead="Text, tables, captions and equations are read from the PDF; scanned pages are read with OCR. Sentences are split and parsed with spaCy — scispaCy’s en_core_sci_sm when installed, otherwise en_core_web_sm — and every paper records the model it was read with."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">Tables</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Both tables drawn with ruling lines and those printed without — most journals’ — found under their
              “Table N” caption by the alignment of their columns. Headers on two lines (σ<sub>bulk</sub> over
              (S cm⁻¹)) are joined; units in brackets or after a slash are read. A row gets its material from a column
              of formulas or, in a table of a series, from its value of x. On 120 random web papers, adding
              unruled tables took the values read from tables from 13 to 62.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Text and captions</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Values are found in the running text and in figure and table captions. Values that exist only as
              points on a plot are not read — MME reads text, not plotted data. Each value keeps its page, its
              section and the sentence or table cell it came from.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Units</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Energies in eV, meV, kJ mol⁻¹, kcal mol⁻¹; conductivities in S cm⁻¹, mS cm⁻¹, µS cm⁻¹, S m⁻¹, mS m⁻¹,
              µS m⁻¹ and inverse ohms (Ω⁻¹ cm⁻¹, mho cm⁻¹); diffusion coefficients in cm² s⁻¹ and m² s⁻¹. Every
              value is converted, and its raw form kept.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Metadata</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Titles, authors, journals, DOIs and years are completed from OpenAlex — or left out with{" "}
              <Kbd>--offline</Kbd>, so a run needs no network and gives the same result on every computer. Every
              table names its articles, so a value is never anonymous.
            </p>
          </Card>
        </div>
      </Section>

      <Section
        id="material"
        number="3"
        title="Tying a value to its material"
        lead="The hardest part of the problem, and the main source of errors. A value is tied to the material its own sentence names, else to the one the sentences before name; the database says which, so the reader can judge."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-5 text-[0.95rem] leading-relaxed text-ink-2">
            <p>
              <b className="text-ink">Composition series</b> such as Li<sub>6+x</sub>P<sub>1−x</sub>Ge<sub>x</sub>S<sub>5</sub>I
              or (100−x)(0.75Li₂S·0.25P₂S₅)·xLiBH₄ are resolved to one compound when x is fixed — in the sentence, the
              one before, a table column of x, or pages later when the paper named only one series that fits.
              Otherwise the series is kept as written, never cut down to a compound it is not.
            </p>
            <p>
              <b className="text-ink">Roles that are never the sample</b> take no value: an electrode of a cell
              (“NCA//Li”), a reagent (“NaH₂PO₄ as a phosphate source”), a filler, the salt of a polymer electrolyte.
              Such values are kept apart, in <Kbd>unassigned_values.csv</Kbd>.
            </p>
            <p>
              <b className="text-ink">Doped samples</b> called by their parent’s name (“the Ta-doped LLZO”) are given to
              the parent compound and flagged, so a person can correct them.
            </p>
          </div>
          <DataTable
            caption="material_link — how each value found its material. The audit found the links from context (the last two) the least reliable."
            head={["material_link", "The material came from"]}
            rows={[
              [<Kbd key="a">table_row</Kbd>, "the row of a table"],
              [<Kbd key="b">apposition · subject</Kbd>, "the value’s own clause, by its grammar"],
              [<Kbd key="c">proximity</Kbd>, "the nearest formula in the sentence"],
              [<Kbd key="d">paper_series · named_series</Kbd>, "a series the paper named, resolved with x"],
              [<Kbd key="e">previous_sentence</Kbd>, "the sentence before"],
              [<Kbd key="f">paragraph_topic</Kbd>, "the topic of the paragraph"],
            ]}
          />
        </div>
      </Section>

      <Section
        id="kinds"
        number="4"
        title="What kind of quantity it is"
        lead="Papers give one name — “activation energy” — to quantities that differ. A static migration barrier leaves out the defect formation energy and is lower than the Arrhenius activation energy of the same material. MME labels each, so they are never compared by mistake."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <DataTable
            caption="energy_kind — read from the value’s clause first, then from the method named just before it, then from the one method of the paper."
            head={["energy_kind", "What it is"]}
            rows={[
              [<Kbd key="1">arrhenius</Kbd>, "slope of long-range transport: impedance, molecular dynamics, PFG-NMR"],
              [<Kbd key="2">migration_barrier</Kbd>, "a static barrier of one hop (NEB)"],
              [<Kbd key="3">bvse</Kbd>, "a bond-valence site-energy barrier"],
              [<Kbd key="4">local_hop</Kbd>, "local hops: NMR relaxation, QENS"],
              [<Kbd key="5">vtf</Kbd>, "a Vogel–Tammann–Fulcher pseudo-activation energy"],
              [<Kbd key="6">rotation · charge_transfer · electron_transfer</Kbd>, "no ion migration at all — flagged, left out of the ranking"],
            ]}
          />
          <div className="space-y-4">
            <Card>
              <h3 className="font-semibold text-ink">Transport component</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Bulk, grain boundary, total or surface — from the paper’s words and table headers (E<sub>a,bulk</sub>,
                σ<sub>gb</sub>). When the paper does not say, the component is assumed and the <Kbd>basis</Kbd> column
                says so; <Kbd>n_assumed</Kbd> counts the assumed fields of each value.
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold text-ink">Origin and attribution</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Experimental or simulation; and whether the value is the paper’s own result (<em>this work</em>) or
                one it quotes (<em>cited</em>) — so a value repeated across introductions is not counted many times.
              </p>
            </Card>
          </div>
        </div>
      </Section>

      <Section
        id="checks"
        number="5"
        title="Checks, flags and confidence"
        lead="A flag points at a value worth a person’s look. It removes nothing, and an unflagged value can still be wrong: how often values are right is measured separately."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <h3 className="font-mono text-sm text-ink">needs_check</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              <em>no</em>, or <em>yes:</em> with the reasons — out of range, unusual formula, doped sample, material from
              another sentence, table text, low confidence.
            </p>
          </Card>
          <Card>
            <h3 className="font-mono text-sm text-ink">plausibility</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              <em>in range</em>, or <em>check:</em> for a number outside what ion conductors show, or a value carried by
              electrons rather than an ion.
            </p>
          </Card>
          <Card>
            <h3 className="font-mono text-sm text-ink">confidence</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              A 0–1 heuristic score of the extraction — not a calibrated probability. Its calibration is measured by{" "}
              <Kbd>mme-eval score</Kbd> and reported.
            </p>
          </Card>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">The Arrhenius cross-check</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              When a paper gives conductivities at several temperatures, MME fits ln σT and ln σ against 1/T and compares
              the slope with the activation energy the paper reports. Disagreements are marked beside the value. On the
              current web database, 6 of 11 checkable values were inconsistent — among them a NASICON value read as
              2.4 eV whose own conductivities give 0.30 eV.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Checking by hand: the Verify tab</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Each activation energy is shown beside the PDF page it was read from, its sentence marked — disputed values
              first. A person marks it correct, wrong, or corrects it. The verdicts are kept outside the database, so a
              rebuild never loses them, and the ranking uses them (<Kbd>--verified-only</Kbd> ranks checked values alone).
            </p>
          </Card>
        </div>
      </Section>

      <Section
        id="ranking"
        number="6"
        title="Ranking, with its uncertainty"
        lead="Each transport component — bulk, grain boundary, total — is ranked on its own: a bulk and a total activation energy are different quantities and are never mixed."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-5 text-[0.95rem] leading-relaxed text-ink-2">
            <p>
              <b className="text-ink">One value per material.</b> By default, the confidence-weighted median of its values
              of that component (<em>consensus</em>): one outlier does not decide. <em>optimistic</em> takes the lowest,{" "}
              <em>conservative</em> the highest.
            </p>
            <p>
              <b className="text-ink">How sure each rank is.</b> 1,000 resamplings of every material’s values (fixed seed)
              give <Kbd>rank_95</Kbd>, the 95 % interval of each rank, and <Kbd>p_top10</Kbd>, the share of resamplings that
              put it in the top ten.
            </p>
            <p>
              <b className="text-ink">Evidence tier.</b> A — three values or more from two papers or more; B — two values or
              more; C — a single value. A material within 0.01 eV of a class limit is marked <em>borderline</em>.
            </p>
            <p>
              <b className="text-ink">Filters.</b> By element, origin, attribution, kind of energy, component, minimum
              confidence, phase; flagged values are left out unless asked for.
            </p>
          </div>
          <div className="space-y-4">
            <DataTable
              caption="Electrolyte classes (criteria.toml). The limits are in a file, not in the code: change them for a study."
              head={["Class", "Activation energy"]}
              align={["left", "right"]}
              rows={[
                ["Superionic", "< 0.25 eV"],
                ["Performant", "0.25 – 0.30 eV"],
                ["Acceptable", "0.30 – 0.40 eV"],
                ["Rejected", "≥ 0.40 eV"],
              ]}
            />
            <CodeBlock
              code={`mme-rank --element Na                 # only the sodium conductors
mme-rank --origin experimental --top 20
mme-rank --kind arrhenius             # one kind of energy only
mme-rank --domain cathode --source ~/MoukhlijMatExtract/WebScraping/web_output_cathode`}
            />
          </div>
        </div>
      </Section>

      <Section
        id="classification"
        number="7"
        title="Classification by structure"
        lead="Each material is classified twice, and each class is written as a database of the same form, so a class can be ranked alone."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">Crystal-structure type</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              NASICON, LISICON, thio-LISICON, garnet, argyrodite, LGPS, perovskite, antiperovskite, spinel, olivine, …
            </p>
            <p className="mt-3 font-mono text-xs text-muted">Classification/crystal_structure/&lt;class&gt;/</p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Structure family</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">Oxide, sulfide, halide, oxyhalide, nitride, hydride, …</p>
            <p className="mt-3 font-mono text-xs text-muted">Classification/structure_families/&lt;class&gt;/</p>
          </Card>
        </div>
        <div className="mt-6">
          <CodeBlock code={`mme-classify
mme-rank --source ~/MoukhlijMatExtract/Classification/crystal_structure/garnet   # rank the garnets alone`} />
        </div>
      </Section>

      <Section
        id="sources"
        number="8"
        title="Finding papers on the web — legally"
        lead={`Part 2 searches ${facts.searchSources} literature services by keyword, keeps the papers on topic, downloads their legal copies and extracts them. API keys are optional: each opens more papers.`}
        className="border-t border-rule"
      >
        <ol className="grid gap-4 md:grid-cols-4">
          {[
            ["Search", `Keywords of a job file, across ${facts.searchSources} services; a search run in the last 30 days is not repeated.`],
            ["Screen", "Topic, property and excluded words give each paper a score; below the minimum, it is left out. Candidates can be reviewed."],
            ["Download", "Legal copies only: open-access copies, and Elsevier and Wiley text-and-data-mining APIs on a subscribing institution’s network."],
            ["Extract", "The same extraction as part 1, into the web database. Interrupted runs go on where they stopped."],
          ].map(([h, b], i) => (
            <li key={h} className="rounded-[24px] bg-surface shadow-[var(--shadow)] p-5">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h3 className="mt-2 font-display text-xl text-ink">{h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{b}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <p className="text-sm font-medium text-ink">The services searched</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {searchSources.map((s) => (
              <li key={s} className="rounded-md border border-rule bg-surface px-2.5 py-1 text-xs text-ink-2">{s}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Callout tone="note" title="Shadow libraries are excluded">
            A paper the log of an earlier downloader records as coming from Sci-Hub, LibGen or the like — or a downloaded
            PDF with no record of its source — is left out of a released dataset, of its ranking and of its
            classification, and listed by DOI in <Kbd>excluded.csv</Kbd>.
          </Callout>
          <Callout tone="note" title="Polite by design">
            Each service is asked with the user’s own contact e-mail, as open databases request. A site that refuses
            programs three times in a row is not asked again in that run; papers it would not give are listed in{" "}
            <Kbd>to_download_by_hand.csv</Kbd>.
          </Callout>
        </div>
        <p className="mt-6 text-sm text-muted">
          Twenty job files cover the families of solid electrolytes, each with its own queries and database —{" "}
          <Link className="text-accent hover:underline" href="/docs/families">see the families</Link>.
        </p>
      </Section>

      <Section
        number="9"
        title="What a database holds"
        lead="Linked tables, the same in every database: as CSV files, as sheets of database.xlsx and as database.json."
        className="border-t border-rule"
      >
        <div className="grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["papers.csv", "every paper, with the version and language model that read it"],
            ["activation_energy.csv", "the activation energies"],
            ["ionic_conductivity.csv", "ionic conductivities"],
            ["electronic_conductivity.csv", "electronic conductivities"],
            ["diffusion_coefficient.csv", "diffusion coefficients"],
            ["properties.csv", "every other property, best effort"],
            ["materials.csv", "the materials, with composition and structure"],
            ["unassigned_values.csv", "values without a material"],
            ["methods.csv", "measurement and simulation methods"],
            ["tables.csv · figures.csv", "the papers’ tables and captions"],
            ["relations.csv", "material ↔ value links"],
            ["run_manifest.json", "how the database was made"],
          ].map(([f, d]) => (
            <div key={f} className="bg-surface p-4">
              <p className="font-mono text-[0.78rem] text-ink">{f}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          Every column is described in the <Link className="text-accent hover:underline" href="/docs/data-dictionary">data dictionary</Link>, which also
          ships inside each database.
        </p>
      </Section>
    </>
    </EnglishOnly>
  );
}
