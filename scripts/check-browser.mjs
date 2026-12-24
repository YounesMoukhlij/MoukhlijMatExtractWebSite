// Opens the built site in Chrome and checks what only a browser shows: the header fits in every language, no page scrolls
// sideways, no script fails, and no serious accessibility problem (axe, WCAG 2.1 A and AA) in light and in dark. It also uses
// the table of values (check-explorer.mjs).
// Run after `npm run build` (part of `npm run check`). Uses the installed Google Chrome; nothing is downloaded.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { checkExplorer } from "./check-explorer.mjs";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const locales = ["en", "fr", "ar", "es", "it", "de", "pt", "ru", "zh", "ja"]; // as lib/i18n/config.ts
const technical = ["method", "validation", "get-started", "explore", "laboratories", "reviewers", "cite", "docs", "docs/manual", "changelog"]; // in English
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain", ".csv": "text/csv" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join("out", normalize(path.startsWith(base) ? path.slice(base.length) : "/missing"));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const origin = `http://127.0.0.1:${server.address().port}${base}`;

const jobs = [];
for (const lang of locales) for (const page of ["", "about/"]) for (const width of [390, 1280, 1440]) jobs.push({ url: `/${lang}/${page}`, width });
for (const page of technical) for (const width of [390, 1280]) jobs.push({ url: `/en/${page}/`, width });
for (const url of ["/en/", "/ar/", "/en/about/", ...technical.map((p) => `/en/${p}/`)]) for (const scheme of ["light", "dark"]) jobs.push({ url, width: 1280, scheme, axe: true });

const problems = [];
// The 3D scenes need WebGL: a machine without a graphics card (GitHub's) draws them in software.
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader", ...(process.env.CHROME_ARGS?.split(" ") ?? [])] });
async function run(job) {
  const context = await browser.newContext({ viewport: { width: job.width, height: 800 }, colorScheme: job.scheme ?? "light", reducedMotion: "reduce" });
  const page = await context.newPage();
  const where = `${job.url} at ${job.width} px${job.scheme ? `, ${job.scheme}` : ""}`;
  page.on("pageerror", (e) => problems.push(`${where}: script error: ${e.message.slice(0, 200)}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${where}: ${r.status()} for ${r.url()}`));
  await page.goto(origin + job.url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if (job.axe) {
    // the parts that fade in on scroll are checked as they end up
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}[data-reveal]{opacity:1!important}" });
    await page.evaluate(() => scrollTo(0, 600)); // the header on its own background, not see-through over the night panel
    await page.waitForFunction(() => document.querySelector("header > div").classList.contains("text-ink"));
    await page.evaluate(axe);
    const found = await page.evaluate(() =>
      globalThis.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"], resultTypes: ["violations"] }).then((r) =>
        r.violations.filter((v) => ["serious", "critical"].includes(v.impact)).map((v) => ({
          id: v.id, n: v.nodes.length, at: v.nodes.slice(0, 3).map((n) => `${n.target.join(" ")} ${n.any[0]?.message?.slice(0, 160) ?? ""}`),
        }))),
    );
    for (const v of found) problems.push(`${where}: ${v.id} (${v.n}): ${v.at.join(" ; ")}`);
  } else {
    const { header, sideways } = await page.evaluate(() => {
      const bar = document.querySelector("header > div");
      const edge = bar.getBoundingClientRect();
      const parts = [...bar.children].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
      return {
        header: Math.round(Math.max(0, ...parts.map((r) => Math.max(r.right - edge.right, edge.left - r.left)))),
        sideways: document.documentElement.scrollWidth - innerWidth,
      };
    });
    if (header > 0) problems.push(`${where}: the header is ${header} px too wide`);
    if (sideways > 0) problems.push(`${where}: the page scrolls sideways by ${sideways} px`);
  }
  await context.close();
}
const total = jobs.length;
let explorer = "";
try {
  explorer = await checkExplorer(browser, origin, problems); // first and alone: it times the large table
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      try { await run(job); } catch (e) { problems.push(`${job.url} at ${job.width} px: not checked: ${e.message.split("\n")[0]}`); }
    }
  }));
} finally {
  await browser.close();
  server.close();
}
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`${explorer}\n✓ ${total} page views in Chrome`);
