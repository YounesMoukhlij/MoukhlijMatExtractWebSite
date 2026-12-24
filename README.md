# MoukhlijMatExtract — website

The website of [MoukhlijMatExtract (MME)](https://github.com/YounesMoukhlij/MoukhlijMatExtract): what it does,
how it works, how accurate it is, how to install and use it, and a guide for reviewers. Next.js 16 (App Router),
Tailwind CSS 4, every page prerendered as static HTML and hosted on GitHub Pages.

## Pages

| Route | What it holds |
|---|---|
| `/` | overview, the pipeline, the three domains, what a value carries, the worked example, credibility |
| `/method` | how each step works: reading, materials, kinds of energy, flags, classification, ranking, ML datasets, web sources |
| `/validation` | precision and recall with 95 % intervals, what the flags are worth, the evaluation protocol |
| `/get-started` | requirements, installation, the demo, the five parts from the window and the terminal |
| `/reviewers` | a 20-minute path through the project; each claim with the file or command that verifies it |
| `/docs`, `/docs/[slug]` | the repository's own `docs/*.md`, rendered (manual, commands, data dictionary, …) |
| `/changelog` | `CHANGELOG.md`, rendered |
| `/cite` | BibTeX, APA, CITATION.cff, the author, the license |

## Languages

Ten languages, each at its own address: `/en`, `/fr`, `/ar` (right to left), `/es`, `/it`, `/de`, `/pt`, `/ru`,
`/zh`, `/ja`. A visitor without a language in the address is sent to the one their browser asks for (or the one they chose
with the switcher, kept in the `mme-lang` cookie), else English: see `scripts/pages-fallbacks.mjs`.

- **The text** of the navigation, footer, home page and About page is in `lib/i18n/<lang>.ts`. English (`en.ts`) is the
  reference: TypeScript refuses a dictionary that lacks a key. Names, journals, paper titles and program output
  (column names, flags) are never translated.
- **The technical pages** (Method, Validation, Get started, Reviewers, Cite, Docs, Changelog) stay in English — the
  working language of the field — with a short note in the reader's language (`components/EnglishOnly.tsx`).
- **Right to left:** Arabic pages are `dir="rtl"`; layouts use logical spacing (`ps-`, `me-`, `start-`, `text-start`),
  and code, formulas and charts always read left to right.
- **To add a language:** add it to `lib/i18n/config.ts`, copy `en.ts` to `<lang>.ts`, translate, and register it in
  `lib/i18n/index.ts`.

## Develop

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (also type-checks)
```

## Keep it in step with the project

- **Every day, by itself.** `.github/workflows/sync.yml` compares the project's `main` with the commit in
  `content/facts.json`. When the project has moved, it copies the documents, counts the tests, builds and checks the site,
  and opens a pull request that says whether the checks passed. Nothing goes online until you merge it. Once, on GitHub:
  **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests**.
  It does not rewrite the pages: read the changelog in the pull request, and update them where the project now differs.
- **Documents and the worked example.** `content/` holds copies of the repository's documents, so the site builds on
  its own, and `public/downloads/mme-worked-example.zip` the example for pip users (the two CC BY papers of
  `resources/examples/`, `expected_values.csv` and `content/example-kit/README.md`). After the project's docs or examples change:
  `npm run sync` (reads `../MoukhlijMatExtract`, or `MME_DIR=/path npm run sync`; needs `zip`).
- **The methodology.** The *Methodology* button of the navigation downloads `public/downloads/mme-methodology.pdf`, or
  `mme-methodology.zip`: `content/methodology/mme-methodology.tex` with the logos of its title page, ready for
  `latexmk -pdf` or Overleaf. After an edit of the `.tex`: `npm run methodology` makes both (needs `zip` and TeX Live or
  MacTeX). Its version, date and number of tests are at the top of the `.tex`.
- **Facts and links.** `content/facts.json` (written by `npm run sync`) holds the version and the number of tests; `lib/site.ts` the
  repository URL, the other counts,
  `pypiPublished` (true: users install with pip; set it to false only if the site goes live before the package is on
  PyPI) and `doi` (set once Zenodo mints it).
- **The worked example.** `lib/demo.ts` holds the 11 values of `resources/examples/expected_values.csv` with their fields,
  from `mme-local extract -i resources/examples/papers --offline`. Update it when a release changes them.
- **The measurements.** `components/charts.tsx` (`precision`, `recall`) and `app/validation/page.tsx`,
  from `docs/LIMITATIONS.md`.

## Check

```bash
npm run build && npm run check   # about a minute; needs Google Chrome
```

- **Types:** `tsc`.
- **`scripts/check-site.mjs`:** every internal link and anchor, the methodology downloads against the `.tex` and the
  project's version, and the values of `lib/demo.ts` against `content/expected_values.csv`.
- **`scripts/check-browser.mjs`:** in Chrome, that the header fits in the ten languages, that no page scrolls sideways, that
  no script fails, and that axe finds no serious accessibility problem in light or dark.

The same checks run on every pull request (`checks.yml`) and before every deployment: if one fails, the site stays as it is.

## Deploy on GitHub Pages

The site is a static export (`output: "export"` in `next.config.ts`): `npm run build` writes plain HTML to `out/`.
`.github/workflows/deploy.yml` builds and publishes it on every push to `main`.

1. Once, on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main` (or run the workflow by hand from the **Actions** tab). The site appears at
   `https://younesmoukhlij.github.io/MoukhlijMatExtractWebSite/`.

The workflow sets `NEXT_PUBLIC_BASE_PATH` (the `/MoukhlijMatExtractWebSite` prefix) and `NEXT_PUBLIC_SITE_URL` (for the
sitemap, canonical links and social previews) from the Pages settings, so a custom domain needs no code change.
Links to files in `public/` go through `asset()` from `lib/site.ts` so they carry the prefix; `<Link>` adds it itself.

There is no server, so `scripts/pages-fallbacks.mjs` (run after `next build`) writes `out/index.html`, which sends
`/` to the visitor's language (the `mme-lang` cookie, else the browser's, else English), and `out/404.html`, which
sends `/about` to `/<lang>/about/` and an unknown page to `/<lang>/404/`.

To preview the production build locally under the same prefix:

```bash
NEXT_PUBLIC_BASE_PATH=/MoukhlijMatExtractWebSite npm run build
mkdir -p /tmp/pages && ln -sfn "$PWD/out" /tmp/pages/MoukhlijMatExtractWebSite
python3 -m http.server -d /tmp/pages 8000   # http://localhost:8000/MoukhlijMatExtractWebSite/
```
