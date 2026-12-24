// The two downloads of the "Methodology" button, from content/methodology/mme-methodology.tex and the logos of its title page:
// - public/downloads/mme-methodology.zip: one folder that compiles as it is, and that Overleaf takes as a project;
// - public/downloads/mme-methodology.pdf: the same, compiled.
// Run after the .tex or a logo changes:  npm run methodology   (needs `zip`, and `latexmk` of a TeX distribution)
// content/methodology/built.sha256 records the .tex they were made from: `npm run check` refuses older downloads.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { zipFolder } from "./zip.mjs";

const name = "mme-methodology";
const work = mkdtempSync(join(tmpdir(), "mme-methodology-"));
const folder = join(work, name);
mkdirSync(join(folder, "logos"), { recursive: true });
cpSync(resolve("content", "methodology", `${name}.tex`), join(folder, `${name}.tex`));
for (const logo of ["usms.png", "fpk.png", "ls2me.png"]) cpSync(resolve("public", "logos", logo), join(folder, "logos", logo));

const zip = resolve("public", "downloads", `${name}.zip`);
mkdirSync(resolve("public", "downloads"), { recursive: true });
zipFolder(zip, work, name);

const pdf = resolve("public", "downloads", `${name}.pdf`);
try {
  // the date of the document, not of the build: the same .tex gives the same PDF
  const env = { ...process.env, SOURCE_DATE_EPOCH: "1798070400", FORCE_SOURCE_DATE: "1" };
  execFileSync("latexmk", ["-pdf", "-interaction=nonstopmode", "-halt-on-error", `${name}.tex`], { cwd: folder, stdio: "pipe", env });
} catch (error) {
  console.error(error.code === "ENOENT" ? "latexmk not found: install TeX Live or MacTeX." : String(error.stdout).slice(-3000));
  process.exit(1);
}
cpSync(join(folder, `${name}.pdf`), pdf);
const tex = readFileSync(resolve("content", "methodology", `${name}.tex`));
writeFileSync(resolve("content", "methodology", "built.sha256"), createHash("sha256").update(tex).digest("hex") + "\n");
rmSync(work, { recursive: true, force: true });
console.log(`public/downloads/${name}.zip\npublic/downloads/${name}.pdf`);
