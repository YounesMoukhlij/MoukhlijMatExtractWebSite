import { readdirSync, rmSync, utimesSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

/** Zips `folder` (inside `work`) to `zip`. The dates are fixed and the files sorted, so the same files give the same zip. */
export function zipFolder(zip, work, folder) {
  const files = readdirSync(join(work, folder), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(work.length + 1))
    .sort();
  const date = new Date("2026-01-01T12:00:00Z");
  for (const file of files) utimesSync(join(work, file), date, date);
  rmSync(zip, { force: true });
  execFileSync("zip", ["-qX", zip, ...files], { cwd: work, env: { ...process.env, TZ: "UTC" } });
}
