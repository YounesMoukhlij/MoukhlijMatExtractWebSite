// One place for every fact and link the site shows about the project. The version, its date and the number of tests come
// from the project itself: `npm run sync` writes them to content/facts.json. The rest is updated by hand.
import counted from "@/content/facts.json";

// The path prefix the site is served under (GitHub Pages: "/MoukhlijMatExtractWebSite"). <Link> and the router add it
// themselves; plain <a href> and <img src> to files in public/ need `asset()`.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${basePath}${path}`;

export const site = {
  name: "MoukhlijMatExtract",
  short: "MME",
  tagline: "Extract · Classify · Rank",
  description:
    "Open-source software that mines the scientific literature for solid-state battery data — solid electrolytes, cathodes and anodes — and keeps every value traceable to its source.",
  version: counted.version,
  released: counted.released,
  license: "AGPL-3.0-or-later",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://younesmoukhlij.github.io/MoukhlijMatExtractWebSite",
  repo: "https://github.com/YounesMoukhlij/MoukhlijMatExtract",
  pypi: "https://pypi.org/project/moukhlijmatextract/",
  // Is `moukhlijmatextract` on PyPI? Not on 2026-12-24 (https://pypi.org/pypi/moukhlijmatextract/json answers 404).
  // Set to true on the day it is published: every install command and note of the site then changes by itself.
  pypiPublished: false as boolean,
  // The worked example for pip users (built by `npm run sync` from the repository's resources/examples/).
  exampleKit: asset("/downloads/mme-worked-example.zip"),
  // The methodology, as a PDF and as LaTeX with the logos of its title page (both built by `npm run methodology` from
  // content/methodology/).
  methodology: { pdf: asset("/downloads/mme-methodology.pdf"), tex: asset("/downloads/mme-methodology.zip") },
  // Set once Zenodo has minted the software DOI, e.g. "10.5281/zenodo.1234567".
  doi: null as string | null,
  // The institution, named the same way everywhere on the site.
  institution: {
    lab: "Laboratory of Materials Science, Mathematics and Environment",
    labShort: "LS2ME",
    faculty: "Multidisciplinary Faculty of Khouribga",
    facultyShort: "FPK",
    university: "Sultan Moulay Slimane University",
    universityShort: "USMS",
    universityLocal: "Université Sultan Moulay Slimane",
    city: "Khouribga",
    country: "Morocco",
  },
  author: {
    name: "Younes Moukhlij",
    role: "PhD student in solid-state electrolytes, creator of MME",
    affiliation: "Multidisciplinary Faculty of Khouribga (FPK), Sultan Moulay Slimane University (USMS)",
    affiliationShort: "FPK · USMS",
    school: "1337 Coding School",
    email: "younes.moukhlij@usms.ac.ma",
    orcid: "0009-0005-7348-7942",
    linkedin: "https://www.linkedin.com/in/younesmoukhlij/",
    github: "https://github.com/YounesMoukhlij",
  },
} as const;

/** The one command that installs MME today. The archive of GitHub needs no Git. */
export const installCommand = site.pypiPublished ? "pip install moukhlijmatextract" : `pip install ${site.repo}/archive/main.zip`;

export const repoFile = (path: string) => `${site.repo}/blob/main/${path.replace(/^\.?\//, "")}`;
export const repoTree = (path: string) => `${site.repo}/tree/main/${path.replace(/^\.?\//, "")}`;

export const nav = [
  { href: "/about", label: "About us" },
  { href: "/method", label: "Method" },
  { href: "/validation", label: "Validation" },
  { href: "/docs", label: "Docs", menu: true },
  { href: "/reviewers", label: "For reviewers" },
] as const;

export const docsMenu = [
  { href: "/docs/manual", label: "Manual", note: "install, run, read the outputs" },
  { href: "/docs/commands", label: "Command reference", note: "every option of every command" },
  { href: "/docs/data-dictionary", label: "Data dictionary", note: "every column of every table" },
  { href: "/docs/limitations", label: "Known limitations", note: "with the measurements" },
  { href: "/explore", label: "Explore the data", note: "search, filter, download" },
  { href: "/laboratories", label: "For laboratories", note: "privacy, files, licence" },
  { href: "/changelog", label: "Changelog", note: "release by release" },
  { href: "/cite", label: "Cite MME", note: "BibTeX, APA, CFF" },
] as const;

export const facts = {
  tests: counted.tests,
  testFiles: counted.testFiles,
  searchSources: 76, // SOURCES of core/WebScraping/averageScrap/job.py
  fetchSources: 21, // RESOLVERS of the same file
  families: 20,
  domains: 3,
  commands: 9,
  ciTargets: 3, // operating systems: Linux (Python 3.11–3.13), macOS and Windows (Python 3.13)
};

/** 1319 as the reader's language writes it: 1,319 · 1 319 · 1319. */
export function count(n: number, lang: string): string {
  const separator = ({ en: ",", zh: ",", ja: ",", fr: "\u202f", ru: "\u202f" } as Record<string, string>)[lang] ?? "";
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}
