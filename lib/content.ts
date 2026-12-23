import { readFileSync } from "node:fs";
import { join } from "node:path";
import GithubSlugger from "github-slugger";

const root = join(process.cwd(), "content");

export type DocMeta = {
  slug: string;
  file: string;
  title: string;
  summary: string;
  group: "Use" | "Reference" | "Evidence";
};

// The documents of the repository, in reading order. Their files are copied by `npm run sync`.
export const docs: DocMeta[] = [
  { slug: "manual", file: "docs/MANUAL.md", title: "Manual", group: "Use",
    summary: "Install, run every part for electrolytes, cathodes and anodes, read the outputs, reproduce a result." },
  { slug: "commands", file: "docs/COMMANDS.md", title: "Command reference", group: "Use",
    summary: "Every option of every command, generated from each command's own --help." },
  { slug: "families", file: "docs/FAMILIES.md", title: "Electrolyte families", group: "Reference",
    summary: "The twenty job files of the web search: one per family of solid electrolytes." },
  { slug: "data-dictionary", file: "docs/DATA_DICTIONARY.md", title: "Data dictionary", group: "Reference",
    summary: "Every table and every column of a database, with its units and meaning." },
  { slug: "evaluation", file: "docs/EVALUATION.md", title: "Evaluation tool", group: "Evidence",
    summary: "mme-eval: precision, recall and F1 against values checked by a person; agreement of annotators." },
  { slug: "evaluation-protocol", file: "docs/EVALUATION_PROTOCOL.md", title: "Evaluation protocol", group: "Evidence",
    summary: "The held-out garnet/NASICON evaluation, written before any paper was drawn." },
  { slug: "limitations", file: "docs/LIMITATIONS.md", title: "Known limitations", group: "Evidence",
    summary: "What the program does not do, or does not do well, with the measurements behind each point." },
  { slug: "publishing", file: "docs/PUBLISHING.md", title: "Publishing a release", group: "Reference",
    summary: "Building, checking and publishing a release on PyPI and Zenodo." },
];

export const docFileToSlug: Record<string, string> = Object.fromEntries(
  docs.map((d) => [d.file.split("/").pop()!, d.slug]),
);
docFileToSlug["README.md"] = "evaluation"; // core/Evaluation/README.md

export function readContent(file: string): string {
  return readFileSync(join(root, file), "utf8");
}

export function getDoc(slug: string) {
  const meta = docs.find((d) => d.slug === slug);
  if (!meta) return null;
  const raw = readContent(meta.file);
  // The first heading is the page title; the site shows its own.
  const body = raw.replace(/^#\s+.*\n+/, "");
  return { meta, body, headings: headingsOf(body) };
}

export type Heading = { depth: 2 | 3; text: string; id: string };

/** The ## and ### headings of a markdown text, with the ids rehype-slug gives them. */
export function headingsOf(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let fenced = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    const id = slugger.slug(text);
    const depth = m[1].length;
    if (depth === 2 || depth === 3) out.push({ depth, text, id });
  }
  return out;
}

export type ExpectedValue = {
  paper: string;
  property: "activation_energy" | "ionic_conductivity";
  material: string;
  value: number;
  attribution: "this work" | "cited";
  page: number;
};

export function expectedValues(): ExpectedValue[] {
  const [, ...rows] = readContent("expected_values.csv").trim().split("\n");
  return rows.map((r) => {
    const [paper, property, material, value, attribution, page] = r.split(",");
    return { paper, property: property as ExpectedValue["property"], material, value: Number(value),
      attribution: attribution as ExpectedValue["attribution"], page: Number(page) };
  });
}
