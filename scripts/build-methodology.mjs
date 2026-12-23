// The download of the "Methodology" button: content/methodology/mme-methodology.tex with the logos of its title page,
// as public/downloads/mme-methodology.zip (one folder that compiles as it is, and that Overleaf takes as a project).
// Run after the .tex or a logo changes:  npm run methodology   (needs `zip`)
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const name = "mme-methodology";
const work = mkdtempSync(join(tmpdir(), "mme-methodology-"));
const folder = join(work, name);
mkdirSync(join(folder, "logos"), { recursive: true });
cpSync(resolve("content", "methodology", `${name}.tex`), join(folder, `${name}.tex`));
for (const logo of ["usms.png", "fpk.png", "ls2me.png"]) cpSync(resolve("public", "logos", logo), join(folder, "logos", logo));

const zip = resolve("public", "downloads", `${name}.zip`);
mkdirSync(resolve("public", "downloads"), { recursive: true });
rmSync(zip, { force: true });
execFileSync("zip", ["-qrX", zip, name], { cwd: work });
rmSync(work, { recursive: true, force: true });
console.log(`public/downloads/${name}.zip`);
