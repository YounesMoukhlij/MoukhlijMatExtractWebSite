import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { Callout, Card, DataTable, Figure, Kbd, PageHeader, Section } from "@/components/ui";
import { PipelineDiagram } from "@/components/figures";
import { CodeBlock } from "@/components/CodeBlock";
import { Download } from "lucide-react";
import { facts, site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/method", {
    title: "Method",
    description:
      "How MoukhlijMatExtract reads papers, ties each value to its material, labels what kind of quantity it is, classifies the materials by structure, ranks them with rank intervals and prepares datasets for machine learning.",
  });
}

// The 76 sources of SOURCES in the project's mme/web/averageScrap/job.py, by kind.
const searchSources: [string, string[]][] = [
  ["Indexes, publishers and open repositories", [
    "OpenAlex", "arXiv", "Crossref", "Semantic Scholar", "Europe PMC", "OpenAIRE", "DOAJ", "CORE", "Springer Nature",
    "J-STAGE", "DataCite", "Zenodo", "figshare", "OSF", "PLOS", "BASE", "Dimensions", "The Lens", "Scopus",
    "Web of Science", "IEEE Xplore", "NASA ADS", "NASA NTRS", "LA Referencia", "theses.fr", "OSTI.GOV", "HAL",
    "CiNii Research",
  ]],
  ["National archives, research institutes and journals", [
    "SwePub (Sweden)", "NVA (Norway)", "MPG.PuRe (Max Planck Society)", "Fraunhofer Society", "German National Library",
    "TR Dizin (Türkiye)", "ISTEX (France)", "CNR (Italy)", "NIMS (Japan)", "Korea Citation Index", "KoreaScience",
    "Journal of Inorganic Materials (China)", "Materials Reports (China)",
  ]],
  ["University repositories", [
    "MIT", "Maryland", "Virginia Tech", "Minnesota", "Washington", "Wisconsin", "Colorado State", "Delaware", "Cambridge",
    "Edinburgh", "Toronto", "Calgary", "Waterloo", "Alberta", "McMaster", "Ottawa", "Queen’s (Canada)", "Aalto", "Giessen",
    "Ulm", "Stuttgart", "Hannover", "TU Berlin", "HU Berlin", "Brno", "Ural Federal", "NTU Singapore", "UNSW Sydney",
    "Kyoto", "Hong Kong Polytechnic", "National Taiwan", "NYCU (Taiwan)", "IISER Pune", "IIT Guwahati", "Thapar Institute",
  ]],
];

export default async function MethodPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="Method"
        title="From a PDF to a classified, ranked database"
        lead={`A rule-based pipeline that runs on a laptop: no cloud service, and no AI model decides a value. Each step is described here as it is implemented, with the choices it makes and what it does when it cannot be sure.`}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          {[
            { href: site.methodology.pdf, label: "Full methodology, PDF" },
            { href: site.methodology.tex, label: "LaTeX source (.zip)" },
          ].map((f) => (
            <a
              key={f.href}
              href={f.href}
              download
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/45 px-6 text-[0.95rem] font-medium text-white transition hover:border-white hover:bg-white/10"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {f.label}
            </a>
          ))}
        </div>
      </PageHeader>

      <Section number="1" title="Overview">
        <Figure number="1" caption="The five parts. A database written by part 1 or 2 has one CSV per quantity, an Excel workbook and a JSON file, and a run manifest of how it was made.">
          <PipelineDiagram />
        </Figure>
        <div className="mt-8">
          <DataTable
            head={["#", "Part", "Command", "Reads", "Writes"]}
            rows={[
              ["1", <b key="p1" className="whitespace-nowrap text-ink">Local extraction</b>, <Kbd key="k1">mme-local</Kbd>, "your PDFs", "a database: one CSV per quantity, database.xlsx, database.json"],
              ["2", <b key="p2" className="whitespace-nowrap text-ink">Web scraping</b>, <Kbd key="k2">mme-web</Kbd>, "the keywords of a job file", "the legal open-access copies it finds, and a database of the same form"],
              ["3", <b key="p3" className="whitespace-nowrap text-ink">Classification</b>, <Kbd key="k3">mme-classify</Kbd>, "the databases of parts 1 and 2", "one database per crystal family and per chemical family"],
              ["4", <b key="p4" className="whitespace-nowrap text-ink">Ranking</b>, <Kbd key="k4">mme-rank</Kbd>, "the databases, with the families of part 3", "materials ranked by activation energy or conductivity, per mobile ion and component, and an HTML report"],
              ["5", <b key="p5" className="whitespace-nowrap text-ink">ML datasets</b>, <Kbd key="k5">mme-ml-export</Kbd>, "a class of part 3, or a database", "a dataset for machine learning, with its sources and a datasheet"],
            ]}
          />
        </div>
      </Section>

      <Section
        id="reading"
        number="2"
        title="Reading a paper"
        lead="Text, tables, captions and equations are read from the PDF; scanned pages are read with OCR. For open-access papers, the publisher’s XML is read when Europe PMC has it. Sentences are split and parsed with spaCy and one model, en_core_web_sm; no extraction starts without it, and every paper records its version."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">Tables</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Both tables drawn with ruling lines and those printed without — most journals’ — found under their
              “Table N” caption by the alignment of their columns. Headers on two lines (σ<sub>bulk</sub> over
              (S cm⁻¹)), or on more, are joined; units in brackets or after a slash are read. A row gets its material from a column
              of formulas or, in a table of a series, from its value of x. On 120 random web papers, adding
              unruled tables took the values read from tables from 13 to 62.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Text and captions</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Values are found in the running text and in figure and table captions. Values that exist only as
              points on a plot are not read automatically; <em>Digitize a plot…</em> in the Verify tab lets a person click
              them (§ 5). Each value keeps its page, its section and the sentence or table cell it came from.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">The publisher’s XML</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              A PDF only suggests which digits are superscripts, which numbers are citations and where a table’s cells
              end; the XML of the article (JATS, from Europe PMC) states it. When an open-access paper has one, it is
              read instead of the PDF’s text, and the PDF still gives the page of each value.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Units</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Energies in eV, meV, kJ mol⁻¹, kcal mol⁻¹; conductivities in S, mS, µS or nS per cm or per m, and in inverse
              ohms (Ω⁻¹ cm⁻¹, mho cm⁻¹); named resistivities in Ω cm, inverted; diffusion coefficients in cm² s⁻¹, m² s⁻¹,
              mm² s⁻¹, µm² s⁻¹, nm² ns⁻¹ or Å² ps⁻¹. An error in brackets, “0.34(5) eV”, is passed over. Every value is
              converted, and its raw form kept.
            </p>
          </Card>
          <Card className="md:col-span-2">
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
              (“NCA//Li”), a reagent (“NaH₂PO₄ as a phosphate source”), a filler, the salt of a liquid, gel or polymer
              electrolyte.
              Such values are kept apart, in <Kbd>unassigned_values.csv</Kbd>.
            </p>
            <p>
              <b className="text-ink">Doped samples</b> are materials of their own: “Ta-doped LLZO” is stored as Ta-doped
              Li₇La₃Zr₂O₁₂ and never counted with its parent. When the paper does not give the amount of dopant, the
              material is marked <em>dopant amount not stated</em>.
            </p>
          </div>
          <DataTable
            caption="material_link — how each value found its material. The links from context (the last two) are the least reliable."
            head={["material_link", "The material came from"]}
            rows={[
              [<Kbd key="a">table_row</Kbd>, "the row of a table"],
              [<Kbd key="b">apposition</Kbd>, "the words next to the value: “0.31 eV (LLZO)”"],
              [<Kbd key="b2">named_with_quantity</Kbd>, "the name given with the quantity: “the activation energy of LLZO is …”"],
              [<Kbd key="b3">list_alignment</Kbd>, "two lists paired in order: “A and B … 0.6 and 1.2 eV, respectively”"],
              [<Kbd key="b4">dependency_parse</Kbd>, "the material closest in the grammar of the sentence"],
              [<Kbd key="c">proximity</Kbd>, "the only, or the nearest, material of the sentence"],
              [<Kbd key="d">paper_series</Kbd>, "a series named earlier in the paper, resolved with x"],
              [<Kbd key="e">previous_sentence</Kbd>, "one of the two sentences before"],
              [<Kbd key="f">paragraph_topic</Kbd>, "the material that leads the sentences before"],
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
              [<Kbd key="1">arrhenius</Kbd>, "slope of long-range transport: impedance, molecular dynamics, PFG-NMR, tracer diffusion"],
              [<Kbd key="2">migration_barrier</Kbd>, "a static barrier of one hop (NEB)"],
              [<Kbd key="3">bvse</Kbd>, "a bond-valence site-energy barrier"],
              [<Kbd key="4">local_hop</Kbd>, "local hops: NMR relaxation, QENS"],
              [<Kbd key="5">vtf</Kbd>, "a Vogel–Tammann–Fulcher pseudo-activation energy"],
              [<Kbd key="6">rotation · reaction · charge_transfer · electron_transfer</Kbd>, "no ion migration at all — flagged, left out of the ranking"],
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
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-semibold text-ink">Stated and assumed conditions</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              <Kbd>temperature</Kbd> and <Kbd>pressure</Kbd> hold only what the paper states. The default taken when it states
              none is kept apart, in <Kbd>assumed_temperature</Kbd> and <Kbd>assumed_pressure</Kbd>. A value whose mobile ion
              neither the paper nor the formula names is given none.
            </p>
          </Card>
          <Card>
            <h3 className="font-semibold text-ink">Kind of diffusion coefficient</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              <Kbd>diffusion_kind</Kbd> tells <em>tracer</em>, <em>self</em>, <em>jump</em> and <em>chemical</em> diffusion
              apart, and a prefactor D₀. A chemical coefficient (GITT, Warburg) holds the thermodynamic factor and cannot be
              set against the others.
            </p>
          </Card>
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
              <em>in range</em>, or <em>check:</em> for a number outside the usual range, or a value carried by electrons rather
              than an ion. The limits are <Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/limitations">conventions of MME</Link>, set to catch misreadings.
            </p>
          </Card>
          <Card>
            <h3 className="font-mono text-sm text-ink">confidence</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              A 0–1 heuristic score of the extraction — not a calibrated probability. It separates right from wrong
              values only weakly (<Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/validation">measured</Link>).
            </p>
          </Card>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">The Arrhenius cross-check</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              When a paper gives conductivities at several temperatures, MME fits ln σT and ln σ against 1/T and compares
              the slope with the activation energy the paper reports. A gap above 0.05 eV and 20 % is marked beside the
              value, with the line used, its R² and whether the slope changes along it. Points that lie on no line (R² below
              0.90) check nothing. In November 2026, 6 of the 11 checkable values of the web database were inconsistent — among them a NASICON value read as
              2.4 eV whose own conductivities give 0.30 eV.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">The physics check</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              The values one paper gives of one material must agree with each other. By the Nernst–Einstein relation, a
              conductivity and a diffusion coefficient give a density of mobile ions; MME accepts 10¹⁹ to 10²⁴ per cm³. An
              activation energy and the conductivity at room temperature give a prefactor; MME accepts 10⁰ to 10¹⁰ S K cm⁻¹.
              These wide limits are its own conventions. A value that no other agrees with is flagged; either number may be the wrong one.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">The same material in other papers</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              A value is set against what at least three other papers give for the same composition, ion, component and
              kind of energy. It is marked <em>far</em> when it leaves their median by more than 0.15 eV (or one decade
              for a conductivity) and by more than three times their spread. Far does not mean wrong: a denser or
              purer sample may well be.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Checking by hand: the Verify tab</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Each activation energy, conductivity or diffusion coefficient is shown beside the PDF page it was read
              from, its sentence marked. A person marks it correct, wrong, or corrects it. The verdicts are kept outside
              the database, so a rebuild never loses them; the ranking and the datasets use them, for every property
              (<Kbd>--verified-only</Kbd> keeps the checked values alone). It can list first the values behind the top
              candidates.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">An AI second opinion, if you want one</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Off by default. A language model that runs on your own computer, with the free program{" "}
              <a className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="https://ollama.com">Ollama</a>, rereads the sentence of a value and says <em>agrees</em>,{" "}
              <em>disagrees</em> or <em>can’t tell</em>: is the number the right quantity, and of the right material? It is not
              told what the extraction chose. It never changes a value, a check, the ranking or a dataset, and its answers are
              kept with the exact model and question.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Digitizing an Arrhenius plot</h3>
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">
              Many papers give an activation energy only as the slope of a plot. A person clicks two ticks of each axis,
              then three points or more of one sample: MME gives the slope with its standard error. The ranking uses a
              digitized value only where the paper prints none for that material.
            </p>
          </Card>
        </div>
      </Section>

      <Section
        id="classification"
        number="6"
        title="Classification by structure"
        lead="Each material is classified twice, by crystal family and by chemical family. Each class is written as a database of the same form, so a class can be ranked alone."
        className="border-t border-rule"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">Crystal family</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              Garnet, NASICON, argyrodite, LGPS-type, LISICON, thio-LISICON, perovskite, antiperovskite, layered, spinel,
              olivine, …
            </p>
            <p className="mt-3 break-words font-mono text-xs text-muted">Classification/by_property/crystal_structure/&lt;class&gt;/</p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Chemical family</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              After the anions: oxide, sulfide, selenide, halide, oxyhalide, nitride, phosphide, hydride, …
            </p>
            <p className="mt-3 break-words font-mono text-xs text-muted">Classification/by_property/structure_families/&lt;class&gt;/</p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">How the crystal family is found</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              The first rule that answers decides, and the result says which: a composition that leaves no doubt
              (Li₇La₃Zr₂O₁₂ is a garnet), then what the papers state, then the composition type, then the doped analogues.
              When none answers, the material has <em>no known crystal family</em>, with the reason.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Checked against measured structures</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              On request, each material is looked up in the Materials Project, your own CIF files, ICSD, MPDS (the last two
              with a license) and the Crystallography Open Database. Only measured structures count. A family the papers
              state is never replaced: a disagreement is reported for a person to settle.
            </p>
          </Card>
        </div>
        <div className="mt-6">
          <CodeBlock code={`mme-classify
mme-rank --source ~/MoukhlijMatExtract/Classification/by_property/crystal_structure/garnet/all_values   # the garnets alone`} />
        </div>
      </Section>

      <Section
        id="ranking"
        number="7"
        title="Ranking, with its uncertainty"
        lead="Each mobile ion and each transport component — bulk, grain boundary, total — is ranked on its own: a bulk and a total activation energy are different quantities and are never mixed."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-5 text-[0.95rem] leading-relaxed text-ink-2">
            <p>
              <b className="text-ink">Two quantities.</b> The activation energy, the lowest first; or the ionic
              conductivity at room temperature (20–30 °C), the highest first (<Kbd>--rank-by ionic-conductivity</Kbd>).
            </p>
            <p>
              <b className="text-ink">Strict by default.</b> A material is ranked only if it holds the mobile ion and has three
              values or more, from two papers or more, of one kind of energy (<Kbd>arrhenius</Kbd>) or, for a conductivity, at a
              temperature the paper states. An electrode need not hold the ion: graphite does not. A small database may have no
              such material: <Kbd>--all-values</Kbd>, or <em>Strict</em> unticked in the window, ranks every value in range.
            </p>
            <p>
              <b className="text-ink">One value per material.</b> By default, the median of its values of that component, each
              counting the same (<em>consensus</em>): one outlier does not decide. <em>optimistic</em> takes the best,{" "}
              <em>conservative</em> the worst.
            </p>
            <p>
              <b className="text-ink">How sure each rank is.</b> 1,000 resamplings of every material’s values (fixed seed)
              give <Kbd>rank_95</Kbd>, the 95 % interval of each rank, and <Kbd>p_top10</Kbd>, the share of resamplings that
              put it in the top ten. A material with a single value has neither: the table says “one value”.
            </p>
            <p>
              <b className="text-ink">Evidence tier.</b> A — three values or more from two papers or more; B — two values or
              more; C — a single value. A material within 0.01 eV, or 0.1 decade, of a class limit is marked <em>borderline</em>.
            </p>
            <p>
              <b className="text-ink">Filters.</b> By family, element, origin, attribution, kind of energy, component, minimum
              confidence, phase; flagged values are left out unless asked for.
            </p>
          </div>
          <div className="space-y-4">
            <DataTable
              caption="Electrolyte classes (criteria.toml). The limits are in a file, not in the code: change them for a study."
              head={["Class", "Activation energy", "Conductivity, 20–30 °C"]}
              align={["left", "right", "right"]}
              rows={[
                ["Superionic", "< 0.25 eV", "≥ 10⁻³ S cm⁻¹"],
                ["Performant", "0.25 – 0.30 eV", "≥ 10⁻⁴ S cm⁻¹"],
                ["Acceptable", "0.30 – 0.40 eV", "≥ 10⁻⁵ S cm⁻¹"],
                ["Rejected", "≥ 0.40 eV", "< 10⁻⁵ S cm⁻¹"],
              ]}
            />
            <CodeBlock
              code={`mme-rank --element Na                 # only the sodium conductors
mme-rank --origin experimental --top 20
mme-rank --all-values                 # not only the strict ones
mme-rank --kind migration_barrier     # another kind of energy
mme-rank --family garnet              # one family
mme-rank --rank-by ionic-conductivity # the highest conductivity first
mme-rank --domain cathode --source ~/MoukhlijMatExtract/WebScraping/web_output_cathode`}
            />
          </div>
        </div>
      </Section>

      <Section
        id="ml"
        number="8"
        title="Datasets for machine learning"
        lead="One family, one property, one transport component, measured or computed: part 5 writes the values that can be compared as one table, and keeps the source of each."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <DataTable
            caption="A dataset, in Ready for ML/<name>/"
            head={["File", "What it holds"]}
            rows={[
              [<Kbd key="1">dataset.csv</Kbd>, "one row per material: the median of its values as the target, the spread, the numbers of values and papers"],
              [<Kbd key="2">values.csv</Kbd>, "every value kept, with its paper, page and sentence"],
              [<Kbd key="3">excluded.csv</Kbd>, "every value left out, with the reason"],
              ["a datasheet", "what the dataset is, how it was made, its limits"],
              [<Kbd key="5">settings.json</Kbd>, "the settings that make the same dataset again"],
            ]}
          />
          <div className="space-y-5 text-[0.95rem] leading-relaxed text-ink-2">
            <CodeBlock
              code={`mme-ml-export --list                  # the families and their values
mme-ml-export --family garnet --target Ea --component bulk --origin experimental
mme-ml-export --family NASICON --target sigma --temperature room --ion Li+`}
            />
            <p>
              <b className="text-ink">Mobile ions apart.</b> By default there is one dataset per mobile ion;{" "}
              <Kbd>--ion all</Kbd> joins them, with the ion as a column.
            </p>
            <p>
              <b className="text-ink">Split by group, never by row.</b> The <Kbd>group</Kbd> column holds the crystal
              family. The same material in the training and the test set would inflate the score.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="sources"
        number="9"
        title="Finding papers on the web — legally"
        lead={`Part 2 searches ${facts.searchSources} literature services by keyword, keeps the papers on topic, downloads their legal copies and extracts them. API keys are optional: each opens more papers.`}
        className="border-t border-rule"
      >
        <ol className="grid gap-4 md:grid-cols-4">
          {[
            ["Search", `Keywords of a job file, across ${facts.searchSources} services; OpenAlex also searches the full text. Lists of DOIs and, optionally, the papers citing and cited by those kept widen the search.`],
            ["Screen", "Topic, property and excluded words give each paper a score; below the minimum, it is left out. Candidates can be reviewed."],
            ["Download", `Legal copies only, from up to ${facts.fetchSources} sources tried in order: open-access links, repositories, OpenAlex’s own copies, preprint servers, and publishers’ text-and-data-mining APIs on a subscribing institution’s network.`],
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
          {searchSources.map(([kind, names]) => (
            <div key={kind} className="mt-4">
              <p className="text-sm text-muted">{kind} ({names.length})</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {names.map((s) => (
                  <li key={s} className="rounded-md border border-rule bg-surface px-2.5 py-1 text-xs text-ink-2">{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Callout tone="note" title="No shadow libraries">
            They are never used. A record beside each downloaded PDF keeps its source, address, license, retrieval date and
            SHA-256; a downloaded paper without such a record, or that an earlier downloader took from a shadow library, is
            not drawn for the evaluation.
          </Callout>
          <Callout tone="note" title="Polite by design">
            Each service is asked with the user’s own contact e-mail, as open databases request. A site that refuses
            programs three times in a row is not asked again in that run; papers it would not give are listed in{" "}
            <Kbd>to_download_by_hand.csv</Kbd>.
          </Callout>
        </div>
        <p className="mt-6 text-sm text-muted">
          Job files are ready for 20 families of solid electrolytes, 12 of cathodes and 11 of anodes, each with its own queries
          and database —{" "}
          <Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/families">see them all</Link>.
        </p>
      </Section>

      <Section
        number="10"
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
          Every column is described in the <Link className="text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent" href="/docs/data-dictionary">data dictionary</Link>, which also
          ships inside each database.
        </p>
      </Section>
    </>
    </EnglishOnly>
  );
}
