// The worked example of the repository (resources/examples/): two open-access CC BY papers, extracted by
// MoukhlijMatExtract 1.0.0 with `mme-local extract -i resources/examples/papers --offline`, on 2026-12-24.
// These are the 11 values of resources/examples/expected_values.csv, with the fields the database stores beside them.
// `note` is the assessment given in resources/examples/README.md — the program's output, not a corrected answer.

export type Paper = { id: string; authors: string; title: string; journal: string; year: number; doi: string };

export const papers: Record<string, Paper> = {
  garnet: {
    id: "10.1021_acs.chemmater.6b02516.pdf",
    authors: "R. Wagner, G. J. Redhammer, D. Rettenwander, et al.",
    title: "Fast Li-Ion-Conducting Garnet-Related Li7–3xFexLa3Zr2O12 with Uncommon I4̅3d Structure",
    journal: "Chem. Mater. 28, 5943–5951",
    year: 2016,
    doi: "10.1021/acs.chemmater.6b02516",
  },
  argyrodite: {
    id: "10.1021_acsomega.8b00377.pdf",
    authors: "A. Sakuda, A. Yamauchi, S. Yubuchi, et al.",
    title: "Mechanochemically Prepared Li2S–P2S5–LiBH4 Solid Electrolytes with an Argyrodite Structure",
    journal: "ACS Omega 3, 5453–5458",
    year: 2018,
    doi: "10.1021/acsomega.8b00377",
  },
};

export type DemoRecord = {
  paper: keyof typeof papers;
  property: "Ea" | "σ";
  material: string;
  value: number; // eV for Ea, S/cm for σ
  reportedAs?: string;
  from: "Table" | "Text";
  source: string;
  page: number;
  kind?: string;
  component: "bulk" | "total";
  origin: "experimental";
  attribution: "this work" | "cited";
  temperature: string;
  confidence: number;
  needsCheck: string;
  link: string;
  sentence: string;
  note?: { verdict: "correct" | "wrong"; text: string };
};

export const records: DemoRecord[] = [
  {
    paper: "garnet", property: "Ea", material: "Li6.46La3Zr2Fe0.18O12", value: 0.29, from: "Table",
    source: "Table 3, row x = 0.18 · column Ea (eV)", page: 7, kind: "arrhenius", component: "bulk",
    origin: "experimental", attribution: "this work", temperature: "296.6 K", confidence: 0.99, needsCheck: "no",
    link: "table_row",
    sentence: "Table 3. Li-Ion Conductivity σbulk and Activation Energy Ea at 23.5 °C for Li7−3xFexLa3Zr2O12 (x = 0.18 and x = 0.25)",
    note: { verdict: "correct", text: "A table without ruling lines: each row is given its own composition, computed from x." },
  },
  {
    paper: "garnet", property: "Ea", material: "Li6.25La3Zr2Fe0.25O12", value: 0.28, from: "Table",
    source: "Table 3, row x = 0.25 · column Ea (eV)", page: 7, kind: "arrhenius", component: "bulk",
    origin: "experimental", attribution: "this work", temperature: "296.6 K", confidence: 0.99, needsCheck: "no",
    link: "table_row",
    sentence: "Table 3. Li-Ion Conductivity σbulk and Activation Energy Ea at 23.5 °C for Li7−3xFexLa3Zr2O12 (x = 0.18 and x = 0.25)",
    note: { verdict: "correct", text: "Read from the same table row as its conductivity." },
  },
  {
    paper: "garnet", property: "Ea", material: "Li7La3Zr2O12", value: 0.29, from: "Text", source: "Text, citing Figure 7",
    page: 6, kind: "arrhenius", component: "bulk", origin: "experimental", attribution: "this work",
    temperature: "room temperature", confidence: 0.729, needsCheck: "yes: material from another sentence",
    link: "paragraph_topic",
    sentence: "The Arrhenius graph in Figure 7 shows that the activation energy is ∼0.29 eV for the samples.",
    note: { verdict: "wrong", text: "Goes to LLZO, the parent compound the paper names, not to the Fe-substituted samples — and is flagged for a person to check." },
  },
  {
    paper: "garnet", property: "σ", material: "Li6.46La3Zr2Fe0.18O12", value: 0.000935, from: "Table",
    source: "Table 3, row x = 0.18 · column σbulk (S cm⁻¹)", page: 7, component: "bulk", origin: "experimental",
    attribution: "this work", temperature: "296.6 K", confidence: 0.99, needsCheck: "no", link: "table_row",
    sentence: "Table 3. Li-Ion Conductivity σbulk and Activation Energy Ea at 23.5 °C for Li7−3xFexLa3Zr2O12 (x = 0.18 and x = 0.25)",
  },
  {
    paper: "garnet", property: "σ", material: "Li6.25La3Zr2Fe0.25O12", value: 0.00138, from: "Table",
    source: "Table 3, row x = 0.25 · column σbulk (S cm⁻¹)", page: 7, component: "bulk", origin: "experimental",
    attribution: "this work", temperature: "296.6 K", confidence: 0.99, needsCheck: "no", link: "table_row",
    sentence: "Table 3. Li-Ion Conductivity σbulk and Activation Energy Ea at 23.5 °C for Li7−3xFexLa3Zr2O12 (x = 0.18 and x = 0.25)",
  },
  {
    paper: "garnet", property: "σ", material: "Fe-doped Li7La3Zr2O12", value: 0.00138, from: "Text", source: "Text", page: 2,
    component: "bulk", origin: "experimental", attribution: "cited", temperature: "room temperature", confidence: 0.379,
    needsCheck: "yes: low confidence", link: "proximity",
    sentence: "Electrochemical impedance spectroscopy (EIS) of Fe-stabilized LLZO reports a Li-ion bulk conductivity of up to 1.38 × 10⁻³ S cm⁻¹ at RT …",
    note: { verdict: "correct", text: "A value of another work quoted in the introduction is marked cited, not this work. The doped sample is kept apart from its parent, LLZO." },
  },
  {
    paper: "argyrodite", property: "Ea", material: "50(0.75Li2S–0.25P2S5)–50LiBH4", value: 0.1658, reportedAs: "16 kJ mol⁻¹",
    from: "Text", source: "Text", page: 3, kind: "arrhenius", component: "total", origin: "experimental",
    attribution: "this work", temperature: "293–343 K", confidence: 0.9, needsCheck: "no", link: "paper_series",
    sentence: "In the temperature range from 20 to 70 °C, the conductivities of the samples with x = 50 obey the Arrhenius law and the conduction activation energy is determined to be 16 kJ mol⁻¹.",
    note: { verdict: "correct", text: "The sentence says only “x = 50”: the series named pages before is found, and the member's composition computed. 16 kJ/mol is converted to 0.166 eV." },
  },
  {
    paper: "argyrodite", property: "σ", material: "50(0.75Li2S–0.25P2S5)–50LiBH4", value: 0.0019, from: "Text", source: "Text",
    page: 5, component: "total", origin: "experimental", attribution: "this work", temperature: "298.1 K", confidence: 0.85,
    needsCheck: "no", link: "paper_series",
    sentence: "The conductivity of the heat-treated x = 50 sample was 1.9 × 10⁻³ S cm⁻¹ at 25 °C, which is almost similar to that of as-obtained samples.",
  },
  {
    paper: "argyrodite", property: "σ", material: "50(0.75Li2S–0.25P2S5)–50LiBH4", value: 0.0018, from: "Text", source: "Text",
    page: 5, component: "total", origin: "experimental", attribution: "this work", temperature: "298.1 K", confidence: 0.816,
    needsCheck: "no", link: "paper_series",
    sentence: "The x = 50 samples that included newly formed crystal phases also exhibited a high conductivity of 1.8 × 10⁻³ S cm⁻¹ at 25 °C …",
  },
  {
    paper: "argyrodite", property: "σ", material: "LiBH4", value: 0.0018, from: "Text", source: "Text", page: 3,
    component: "total", origin: "experimental", attribution: "this work", temperature: "298.1 K", confidence: 0.99,
    needsCheck: "no", link: "proximity",
    sentence: "The crystalline sample with x = 50 exhibits a higher conductivity (1.8 × 10⁻³ S cm⁻¹) at 25 °C than those of the 75Li2S·25P2S5 glass samples …",
    note: { verdict: "wrong", text: "The value goes to LiBH4, the formula nearest to it, not to the x = 50 sample — a known limitation, documented." },
  },
  {
    paper: "argyrodite", property: "σ", material: "LiI", value: 0.001, from: "Text", source: "Text", page: 1,
    component: "total", origin: "experimental", attribution: "cited", temperature: "298.1 K", confidence: 0.579,
    needsCheck: "no", link: "proximity",
    sentence: "For example, LiI in addition to sulfide-based glasses resulted in a high conductivity of 10⁻³ S cm⁻¹ at 25 °C …",
  },
];

/** "Li6.25La3Zr2Fe0.25O12" → parts for rendering subscripts. */
export function formulaParts(formula: string): { text: string; sub: boolean }[] {
  const parts: { text: string; sub: boolean }[] = [];
  const re = /([A-Z][a-z]?|[()·–\-\s]|\d+(?:\.\d+)?)/g;
  let prevIsElementOrParen = false;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(formula))) {
    if (m.index > last) parts.push({ text: formula.slice(last, m.index), sub: false });
    const t = m[0];
    const isNum = /^\d/.test(t);
    parts.push({ text: t, sub: isNum && prevIsElementOrParen });
    prevIsElementOrParen = /^[A-Z]/.test(t) || t === ")";
    last = re.lastIndex;
  }
  if (last < formula.length) parts.push({ text: formula.slice(last), sub: false });
  return parts;
}

/** The three commands that take the worked example through extraction, ranking and classification. `--all-values`: by default the
   ranking keeps only materials with 3 values from 2 papers, which two papers cannot give. Kept in a plain
   module, not the client component, so server pages receive the text itself. */
export const exampleCommands = `mme-local    extract -i "$PWD/papers" -o "$PWD/output/database" --offline
mme-rank     --source "$PWD/output/database" --out "$PWD/output/ranking" --all-values
mme-classify --source "$PWD/output/database" --out "$PWD/output/classes"`;
