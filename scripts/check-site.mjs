// Checks the built site in out/ without a browser: every internal link and anchor, every file it points to, the downloads
// of the methodology, and the worked example typed in lib/demo.ts. Run after `npm run build` (part of `npm run check`).
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { records } from "../lib/demo.ts";
import { parseCsv, quotingColumns, requiredColumns } from "../lib/explore.ts";

const out = "out";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const problems = [];
if (!existsSync(join(out, "en", "index.html"))) {
  console.error("No built site in out/: run `npm run build` first.");
  process.exit(1);
}

// 1. links, anchors and files ------------------------------------------------------------------------------------------
const pages = readdirSync(out, { recursive: true }).filter((f) => f.endsWith("index.html")).map((f) => join(out, f));
const html = new Map(pages.map((f) => [f, readFileSync(f, "utf8")]));
const ids = new Map([...html].map(([f, s]) => [f, new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const missing = new Map(); // address -> the first page that has it
let links = 0;
for (const [page, source] of html) {
  if (page === join(out, "index.html")) continue; // the redirect to the reader's language
  for (const address of new Set([...source.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&")))) {
    if (/^(?:[a-z]+:|\/\/)/i.test(address)) continue; // another site, e-mail, data
    links++;
    const [path, fragment] = address.split("#");
    let file = page;
    if (path) {
      if (!path.startsWith(base + "/") && path !== base) {
        missing.set(`${address} (without the prefix ${base})`, page);
        continue;
      }
      file = join(out, decodeURIComponent(path.slice(base.length).split("?")[0]));
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    }
    if (!existsSync(file)) missing.set(address, page);
    else if (fragment && ids.has(file) && !ids.get(file).has(decodeURIComponent(fragment))) missing.set(address, page);
  }
}
for (const [address, page] of missing) problems.push(`broken link: ${address} in ${page}`);

// 2. the downloads of the methodology are made from the current .tex -----------------------------------------------------
const tex = readFileSync("content/methodology/mme-methodology.tex");
const facts = JSON.parse(readFileSync("content/facts.json", "utf8"));
const zipped = execFileSync("unzip", ["-p", "public/downloads/mme-methodology.zip", "mme-methodology/mme-methodology.tex"]);
const built = readFileSync("content/methodology/built.sha256", "utf8").trim();
if (!zipped.equals(tex) || built !== createHash("sha256").update(tex).digest("hex"))
  problems.push("the methodology downloads are older than the .tex: run `npm run methodology`");
const texVersion = tex.toString().match(/\\newcommand\{\\mmeversion\}\{([^}]+)\}/)?.[1];
if (texVersion !== facts.version)
  problems.push(`the methodology describes version ${texVersion}, the project is at ${facts.version}: review the .tex, then \`npm run methodology\``);

// 3. lib/demo.ts shows the values the project expects ----------------------------------------------------------------------
const key = (...parts) => parts.join(" | ").replaceAll("–", "-");
const expected = readFileSync("content/expected_values.csv", "utf8").trim().split(/\r?\n/).slice(1).map((line) => {
  const [paper, property, material, value, attribution, page] = line.split(",");
  return key(paper.includes("chemmater") ? "garnet" : "argyrodite", property === "activation_energy" ? "Ea" : "σ", material, Number(value), attribution, page);
});
const shown = records.map((r) => key(r.paper, r.property, r.material, r.value, r.attribution, r.page));
for (const row of expected.filter((r) => !shown.includes(r))) problems.push(`lib/demo.ts lacks a value of expected_values.csv: ${row}`);
for (const row of shown.filter((r) => !expected.includes(r))) problems.push(`lib/demo.ts has a value not in expected_values.csv: ${row}`);

// 4. the table of "Explore the data" ---------------------------------------------------------------------------------------
const data = parseCsv(readFileSync(join(out, "data", "values.csv"), "utf8"));
const about = JSON.parse(readFileSync("content/data.json", "utf8"));
for (const c of requiredColumns.filter((c) => !data.columns.includes(c))) problems.push(`public/data/values.csv has no column ${c}`);
for (const c of data.columns.filter((c) => quotingColumns.includes(c))) problems.push(`public/data/values.csv quotes the papers: column ${c}`);
if (about.values !== data.rows.length) problems.push(`content/data.json says ${about.values} values, public/data/values.csv holds ${data.rows.length}: run \`npm run data\``);
if (about.example) { // the values of the two example papers, exactly those the project expects
  const listed = data.rows.map((r) => key(r.doi.includes("chemmater") ? "garnet" : "argyrodite", r.property === "activation_energy" ? "Ea" : "σ", r.material_formula, Number(r.value), r.attribution, r.page));
  if (listed.sort().join("\n") !== [...expected].sort().join("\n")) problems.push("public/data/values.csv differs from expected_values.csv: run `npm run data` on a new extraction of the example papers");
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${html.size} pages, ${links} internal links, ${shown.length} example values, methodology ${texVersion}`);
