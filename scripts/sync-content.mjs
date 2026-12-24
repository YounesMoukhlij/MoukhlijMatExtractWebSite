// Copies the documents of the MoukhlijMatExtract repository into content/, so the site builds on its own
// (the CI build has no copy of the project next to it), and rebuilds the worked-example kit that pip users download
// (public/downloads/mme-worked-example.zip). It also writes content/facts.json: the version, its date and the number of
// tests, which the pages show. .github/workflows/sync.yml runs it every day. Run it by hand after the project's docs or examples change:
//   npm run sync                       # reads ../MoukhlijMatExtract
//   MME_DIR=/path/to/repo npm run sync
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { zipFolder } from "./zip.mjs";

const source = resolve(process.env.MME_DIR ?? "../MoukhlijMatExtract");
const target = resolve("content");
if (!existsSync(join(source, "docs"))) {
  console.error(`No MoukhlijMatExtract repository at ${source} (set MME_DIR).`);
  process.exit(1);
}
mkdirSync(join(target, "docs"), { recursive: true });
for (const name of readdirSync(join(source, "docs")).filter((n) => n.endsWith(".md"))) {
  cpSync(join(source, "docs", name), join(target, "docs", name));
  console.log(`docs/${name}`);
}
for (const name of ["CHANGELOG.md", "CITATION.cff", "resources/examples/expected_values.csv", "core/Evaluation/README.md"]) {
  const out = name === "core/Evaluation/README.md" ? "docs/EVALUATION.md" : name.split("/").pop();
  cpSync(join(source, name), join(target, out));
  console.log(out);
}

// The worked-example kit: the two CC BY papers, unchanged, the expected values and a README with the attribution.
const work = mkdtempSync(join(tmpdir(), "mme-kit-"));
const kit = join(work, "mme-worked-example");
mkdirSync(join(kit, "papers"), { recursive: true });
for (const pdf of readdirSync(join(source, "resources", "examples", "papers")).filter((n) => n.endsWith(".pdf"))) {
  cpSync(join(source, "resources", "examples", "papers", pdf), join(kit, "papers", pdf));
}
cpSync(join(source, "resources", "examples", "expected_values.csv"), join(kit, "expected_values.csv"));
cpSync(join(target, "example-kit", "README.md"), join(kit, "README.md"));
const zip = resolve("public", "downloads", "mme-worked-example.zip");
mkdirSync(resolve("public", "downloads"), { recursive: true });
zipFolder(zip, work, "mme-worked-example");
rmSync(work, { recursive: true, force: true });
console.log("public/downloads/mme-worked-example.zip");

// The facts the pages show. The tests are counted by pytest, which needs the project's own Python environment
// (MME_PYTHON, else its .venv); without it the last count is kept, and the script says so.
const git = (...args) => execFileSync("git", ["-C", source, ...args], { encoding: "utf8" }).trim();
const factsFile = join(target, "facts.json");
const before = existsSync(factsFile) ? JSON.parse(readFileSync(factsFile, "utf8")) : {};
const cff = readFileSync(join(source, "CITATION.cff"), "utf8");
const field = (name) => {
  const found = cff.match(new RegExp(`^${name}:\\s*"([^"]+)"`, "m"));
  if (!found) throw new Error(`CITATION.cff has no ${name}`);
  return found[1];
};
const python = process.env.MME_PYTHON ?? join(source, ".venv", "bin", "python");
let tests = before.tests;
try {
  const out = execFileSync(python, ["-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider"], {
    cwd: source, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  tests = Number(out.match(/^(\d+) tests? collected/m)[1]);
} catch {
  if (!tests) throw new Error(`The tests could not be counted with ${python} (set MME_PYTHON).`);
  console.warn(`! tests not counted (no working pytest at ${python}): kept ${tests}`);
}
const testFiles = git("ls-files").split("\n").filter((f) => /(^|\/)test_[^/]*\.py$/.test(f)).length;
const facts = { version: field("version"), released: field("date-released"), tests, testFiles, commit: git("rev-parse", "HEAD") };
writeFileSync(factsFile, JSON.stringify(facts, null, 2) + "\n");
console.log("facts.json", facts);
if (git("status", "--porcelain")) console.warn("! the project has uncommitted changes: the copies may hold work that is not on main");
