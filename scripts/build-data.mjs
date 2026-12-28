// Makes the table of the page "Explore the data": public/data/values.csv, and content/data.json, which describes it.
// It reads a database as MME writes it (activation_energy.csv, ionic_conductivity.csv, electronic_conductivity.csv,
// diffusion_coefficient.csv, papers.csv), and the values checked by hand in the Verify tab:
//
//   npm run data -- <database folder> --label "…"  [--verification <folder>] [--example]
//
// --verification: the folder of the checks, ~/MoukhlijMatExtract/Verification by default. They are found by the name of the
//   database folder, as MME names them, and joined as MME does: a corrected value is published as corrected, a value marked
//   wrong is left out. --no-verification: no value is checked. --example: these are the two example papers.
// The sentences of the papers, and the columns that quote them, are never published.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { papers as examplePapers } from "../lib/demo.ts";
import { parseCsv, quotingColumns, toCsv } from "../lib/explore.ts";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    label: { type: "string" }, verification: { type: "string" }, "no-verification": { type: "boolean" },
    example: { type: "boolean" }, version: { type: "string" }, date: { type: "string" }, out: { type: "string", default: "." },
  },
});
const stop = (message) => { console.error(message); process.exit(1); };
if (!positionals[0] || !options.label) stop('Usage: npm run data -- <database folder> --label "…" [--verification <folder>] [--example]');
const database = resolve(positionals[0].replace(/^~(?=\/)/, homedir()));
const checks = resolve((options.verification ?? join(homedir(), "MoukhlijMatExtract", "Verification")).replace(/^~(?=\/)/, homedir()));

const tables = [
  { table: "activation_energy", column: "activation_energy_eV", unit: "eV" },
  { table: "ionic_conductivity", column: "ionic_conductivity_S_cm", unit: "S/cm" },
  { table: "electronic_conductivity", column: "electronic_conductivity_S_cm", unit: "S/cm" },
  { table: "diffusion_coefficient", column: "diffusion_coefficient_cm2_s", unit: "cm²/s" },
];
const columns = [
  "property", "material_formula", "value", "unit", "temperature", "transport_component", "mobile_ion", "data_origin",
  "attribution", "energy_kind", "structure", "elements", "page", "source", "assumed", "confidence", "needs_check",
  "checked_by_hand", "title", "authors", "journal", "year", "doi",
];
if (columns.some((c) => quotingColumns.includes(c))) stop("A column that quotes the papers must not be published.");

const read = (file, needed) => {
  if (!existsSync(file)) stop(`Missing: ${file}`);
  const table = parseCsv(readFileSync(file, "utf8"));
  const lacking = needed.filter((c) => !table.columns.includes(c));
  if (lacking.length) stop(`${file} has no column ${lacking.join(", ")}`);
  return table.rows;
};

// The identity of a value, as mme/extraction/verification.py computes it (value_id, row_id).
const space = /[\s\x1c-\x1f\x85]+/g;
const strip = (s) => s.replace(space, " ").trim();
function g(x, digits) { // Python's f"{x:.6g}"
  if (x === 0) return "0";
  const [mantissa, power] = x.toExponential(digits - 1).split("e");
  const e = Number(power);
  if (e >= -4 && e < digits) return String(Number(x.toPrecision(digits)));
  return `${String(Number(mantissa))}e${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;
}
/** Python's round(x, 4): an exact half goes to the even digit (toFixed takes the larger). Only odd multiples of 1/32 are exact halves. */
function round4(x) {
  if (Math.abs(x * 32) % 2 !== 1) return Number(x.toFixed(4));
  const below = Math.floor(x * 1e4);
  return (below % 2 === 0 ? below : below + 1) / 1e4;
}
function valueId(row, { table, column }) {
  const x = Number(row[column]);
  const energy = table === "activation_energy";
  const number = row[column].trim() === "" || !Number.isFinite(x) ? (energy ? row[column].trim() : `${table} ${row[column]}`)
    : energy ? g(round4(x), 6) : `${table} ${g(x, 6)}`;
  return createHash("sha1").update([row.paper_id.trim(), row.page.trim(), strip(row.sentence), number, row.material_formula.trim()].join("|")).digest("hex").slice(0, 16);
}

const symbols = new Set(("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe " +
  "Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu").split(" "));
/** The elements of a material: its composition as MME read it, with the dopants its name gives ("Fe-doped Li7La3Zr2O12"). */
function elementsOf(formula, composition) {
  const [, dopants = "", parent] = /^(.*?)-doped\s+(.*)$/.exec(formula) ?? [null, "", formula];
  const found = new Set((dopants.match(/[A-Z][a-z]?/g) ?? []).filter((s) => symbols.has(s)));
  let known = {};
  try { known = JSON.parse(composition || "{}"); } catch { /* not a composition: the formula is read instead */ }
  if (Object.keys(known).length) Object.keys(known).forEach((s) => found.add(s));
  else if (/^(?:[A-Z][a-z]?|[\d.()[\]+\-–·\s])+$/.test(parent)) {
    const parts = parent.match(/[A-Z][a-z]?/g) ?? [];
    if (parts.every((s) => symbols.has(s))) parts.forEach((s) => found.add(s)); // "PVDF-HFP" is a name, not a formula
  }
  return [...found].sort();
}

const papers = new Map(read(join(database, "papers.csv"), ["paper_id", "title", "authors", "journal", "doi", "publication_year"]).map((p) => [p.paper_id, p]));
// MME writes what it lacks in words ("not printed in the PDF's metadata"): an empty field here.
const known = (text = "") => (/^not /i.test(text.trim()) ? "" : text.trim());
// "NONE" is MME's word for "the paper does not say". The default it then takes is in a column of its own (assumed_temperature);
// the table shows it, and `assumed` says that it is one.
const stated = (text = "") => (text.trim() === "NONE" ? "" : text.trim());
const out = [];
const tally = { checked: 0, corrected: 0, wrong: 0, stray: 0 };
for (const spec of tables) {
  const rows = read(join(database, `${spec.table}.csv`), ["paper_id", "material_formula", spec.column, "page", "sentence", "source", "basis"]);
  const file = join(checks, `${basename(database)}${spec.table === "activation_energy" ? "" : `.${spec.table}`}.csv`);
  const verdicts = new Map(!options["no-verification"] && existsSync(file) ? read(file, ["value_id", "verdict"]).map((v) => [v.value_id, v]) : []);
  const met = new Set();
  for (const found of rows) {
    const id = valueId(found, spec);
    const check = verdicts.get(id);
    if (check) met.add(id);
    if (check?.verdict === "wrong") { tally.wrong++; continue; }
    const row = { ...found };
    let assumed = [...(found.basis ?? "").matchAll(/(?:^|\|\s*)([a-z ]+): assumed\b/g)].map((m) => m[1]);
    if (check?.verdict === "corrected") {
      for (const [name, value] of Object.entries(check)) {
        if (!name.startsWith("corrected_") || !value.trim()) continue;
        row[name.slice("corrected_".length)] = value;
        if (name === "corrected_material_formula") row.composition = "";
      }
    }
    if (check) { tally.checked++; assumed = []; } // a person confirmed every field shown
    if (check?.verdict === "corrected") tally.corrected++;
    const paper = { ...(papers.get(row.paper_id) ?? {}) };
    if (options.example) // extracted offline, so without authors and journal: the credit both licences ask for
      Object.assign(paper, Object.values(examplePapers).find((p) => p.doi === paper.doi) ?? stop(`${row.paper_id} is not an example paper`));
    out.push({
      property: spec.table, material_formula: row.material_formula, value: row[spec.column], unit: spec.unit,
      temperature: stated(row.temperature) || stated(row.assumed_temperature),
      transport_component: row.transport_component, mobile_ion: spec.table === "electronic_conductivity" ? "" : stated(row.mobile_ion),
      data_origin: row.data_origin, attribution: row.attribution, energy_kind: row.energy_kind ?? "", structure: row.structure,
      elements: elementsOf(row.material_formula, row.composition).join(" "), page: row.page, source: row.source,
      assumed: assumed.join(" "), confidence: row.confidence, needs_check: row.needs_check,
      checked_by_hand: !check ? "no" : check.verdict === "corrected" ? "yes, corrected" : "yes",
      title: known(paper.title) || known(row.title), authors: known(paper.authors), journal: known(paper.journal),
      year: known(paper.publication_year), doi: /^10\.\d{4,9}\/\S+$/.test(paper.doi ?? "") ? paper.doi : "",
    });
  }
  tally.stray += verdicts.size - met.size;
}
if (!out.length) stop("The database holds no value.");

const manifestFile = join(database, "run_manifest.json");
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};
const day = options.date ?? new Date().toISOString().slice(0, 10);
const about = {
  label: options.label, example: options.example ?? false, made: day,
  extractedWith: options.version ?? manifest.runs?.findLast((r) => r.part === "extraction")?.environment?.software ?? null,
  values: out.length, papers: new Set(out.map((r) => r.doi || r.title)).size, checked: tally.checked,
};
mkdirSync(join(options.out, "public", "data"), { recursive: true });
mkdirSync(join(options.out, "content"), { recursive: true });
writeFileSync(join(options.out, "public", "data", "values.csv"), "\ufeff" + toCsv(columns, out));
writeFileSync(join(options.out, "content", "data.json"), JSON.stringify(about, null, 2) + "\n");
console.log(about);
console.log(`Checked by hand: ${tally.checked}, of which ${tally.corrected} corrected. Left out as wrong: ${tally.wrong}.` +
  (tally.stray ? ` ${tally.stray} checks match no value of this database.` : ""));
