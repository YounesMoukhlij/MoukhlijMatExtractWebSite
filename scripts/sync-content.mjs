// Copies the documents of the MoukhlijMatExtract repository into content/, so the site builds on its own
// (the CI build has no copy of the project next to it), and rebuilds the worked-example kit that pip users download
// (public/downloads/mme-worked-example.zip). Run after the project's docs or examples change:
//   npm run sync                       # reads ../MoukhlijMatExtract
//   MME_DIR=/path/to/repo npm run sync
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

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
rmSync(zip, { force: true });
execFileSync("zip", ["-qrX", zip, "mme-worked-example"], { cwd: work });
rmSync(work, { recursive: true, force: true });
console.log("public/downloads/mme-worked-example.zip");
