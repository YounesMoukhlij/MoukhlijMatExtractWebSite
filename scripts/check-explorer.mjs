// Uses the page "Explore the data" as a reader does: every filter, sorting, the keyboard, the phone layout, the downloads,
// a file that cannot be read, and a table of 30,000 generated rows (made here, never published). Called by check-browser.mjs.
import { readFileSync } from "node:fs";
import { kelvin, parseCsv, toCsv } from "../lib/explore.ts";

const source = readFileSync("public/data/values.csv", "utf8");
const { columns, rows } = parseCsv(source);
const filters = { // label of the field -> the rows it must keep
  "Contains the element": (r, v) => r.elements.split(" ").includes(v),
  Property: (r, v) => r.property === v,
  "Mobile ion": (r, v) => r.mobile_ion === v,
  "Part of the sample": (r, v) => r.transport_component === v,
  "Measured or computed": (r, v) => r.data_origin === v,
  "Checked by hand": (r, v) => r.checked_by_hand.startsWith(v),
};

export async function checkExplorer(browser, origin, problems) {
  const say = (message) => problems.push(`/en/explore/: ${message}`);
  const same = (what, got, wanted) => JSON.stringify(got) !== JSON.stringify(wanted) && say(`${what}: ${JSON.stringify(got)?.slice(0, 200)} instead of ${JSON.stringify(wanted)?.slice(0, 200)}`);
  const open = async ({ width = 1280, body, status = 200 } = {}) => {
    const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce", acceptDownloads: true });
    const page = await context.newPage();
    page.setDefaultTimeout(15_000);
    page.on("pageerror", (e) => say(`script error: ${e.message.slice(0, 200)}`));
    if (body !== undefined) await page.route("**/data/values.csv", (r) => r.fulfill({ status, contentType: "text/csv", body }));
    await page.goto(`${origin}/en/explore/`, { waitUntil: "load" });
    return page;
  };
  const status = (page) => page.locator('p[role="status"]');
  const count = async (page, n) => {
    const text = `${n.toLocaleString("en-US")} of `;
    await page.waitForFunction((t) => document.querySelector('p[role="status"]')?.textContent.startsWith(t), text)
      .catch(async () => say(`expected “${text}…”, the page says “${await status(page).textContent()}”`));
  };
  const texts = (page, column) => page.locator(`tbody tr > :nth-child(${column})`).allInnerTexts();

  const everyFilter = async () => {
    const page = await open();
    await count(page, rows.length);
    for (const [name, keeps] of Object.entries(filters)) {
      const field = page.getByLabel(name, { exact: true });
      const values = (await field.locator("option").evaluateAll((o) => o.map((x) => x.value))).filter(Boolean);
      if (!values.length) say(`the filter “${name}” is empty`);
      for (const v of values) {
        await field.selectOption(v);
        await count(page, rows.filter((r) => keeps(r, v)).length);
      }
      await field.selectOption("");
    }
    // two filters and a search together, then none
    await page.getByLabel("Property", { exact: true }).selectOption("ionic_conductivity");
    await page.getByLabel("Contains the element").selectOption("Fe");
    await count(page, rows.filter((r) => r.property === "ionic_conductivity" && r.elements.split(" ").includes("Fe")).length);
    await page.getByLabel("Search", { exact: true }).fill("no such thing");
    await count(page, 0);
    await page.getByText("No value matches these filters.").waitFor();
    await page.getByRole("button", { name: "Clear the filters" }).click();
    await count(page, rows.length);
    // formulas are found however they are typed; the search reads the DOI and the authors
    const doi = rows.find((r) => r.doi).doi;
    for (const [field, typed, wanted] of [
      ["Material", rows[0].material_formula.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[d]).toLowerCase(), rows.filter((r) => r.material_formula === rows[0].material_formula)],
      ["Search", doi, rows.filter((r) => r.doi === doi)],
      ["Search", rows[0].authors.split(/[ ,]+/)[2], rows.filter((r) => r.authors.includes(rows[0].authors.split(/[ ,]+/)[2]))],
    ]) {
      const box = page.getByLabel(field, { exact: true });
      await box.fill(typed);
      await count(page, wanted.length);
      if (field === "Search" && typed === doi) {
        const waiting = page.waitForEvent("download");
        await page.getByRole("button", { name: "Download the filtered values" }).click();
        same("the filtered download", parseCsv(readFileSync(await (await waiting).path(), "utf8")), { columns, rows: wanted });
      }
      await box.fill("");
    }
    const waiting = page.waitForEvent("download");
    await page.getByRole("link", { name: "Download all values" }).click();
    same("the whole download", readFileSync(await (await waiting).path(), "utf8") === source, true);
    // each row shows its paper, and no field of the file says what the paper says
    const links = await page.locator("tbody a").evaluateAll((a) => a.map((x) => x.href));
    same("the DOI links", links, rows.filter((r) => r.doi).map((r) => `https://doi.org/${r.doi}`));
    same("the pages", (await texts(page, 5)).map((t) => t.split("\n")[0]), rows.map((r) => (r.page ? `Page ${r.page}` : "—")));
    await page.context().close();
  };

  const sorting = async () => {
    const page = await open();
    await count(page, rows.length);
    const press = async (name) => { // by keyboard
      await page.getByRole("columnheader", { name }).getByRole("button").focus();
      await page.keyboard.press("Enter");
    };
    const shown = async (name, direction) => {
      await page.waitForFunction(([n, d]) => [...document.querySelectorAll("th[aria-sort]")].some((h) => h.innerText.trim() === n && h.ariaSort === d), [name, direction]);
    };
    const values = (sign) => ["activation_energy", "ionic_conductivity", "electronic_conductivity", "diffusion_coefficient"]
      .flatMap((p) => rows.filter((r) => r.property === p).map((r) => Number(r.value)).sort((a, b) => (a - b) * sign));
    const read = async () => (await texts(page, 2)).map((t) => {
      const [, digits, power] = /^([\d.]+)(?:\s×\s10(−?\d+))?/.exec(t.replaceAll("\n", ""));
      return Number(`${digits}e${(power ?? "0").replace("−", "-")}`);
    });
    await press("Value"); await shown("Value", "ascending");
    same("values, lowest first", await read(), values(1));
    await press("Value"); await shown("Value", "descending");
    same("values, highest first", await read(), values(-1));
    await press("Temperature"); await shown("Temperature", "ascending");
    same("temperatures", (await texts(page, 3)).map((t) => kelvin(t)), rows.map((r) => kelvin(r.temperature)).sort((a, b) => a - b));
    await press("Material"); await shown("Material", "ascending");
    const materials = (await texts(page, 1)).map((t) => t.split("\n")[0]);
    same("materials", materials, [...materials].sort(new Intl.Collator("en", { numeric: true }).compare));
    await press("Where"); await shown("Where", "ascending");
    same("pages in order", (await texts(page, 5)).map((t) => parseInt(t.replace("Page ", ""))), rows.map((r) => parseInt(r.page)).sort((a, b) => a - b));
    await press("Paper"); await shown("Paper", "ascending");
    same("years in order", (await texts(page, 6)).map((t) => Number(/\((\d{4})\)/.exec(t)?.[1])), rows.map((r) => Number(r.year)).sort((a, b) => a - b));
    // from the search field, Tab reaches every filter in order
    await page.getByLabel("Search", { exact: true }).focus();
    const reached = [];
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press("Tab");
      reached.push(await page.evaluate(() => document.activeElement.labels?.[0]?.textContent));
    }
    same("the order of the Tab key", reached, ["Material", "Contains the element", "Property", "Mobile ion", "Part of the sample", "Measured or computed", "Checked by hand"]);
    await page.context().close();
  };

  const phone = async () => {
    const page = await open({ width: 360 });
    await count(page, rows.length);
    if (await page.locator("table").isVisible()) say("the wide table shows on a phone");
    same("cards on a phone", await page.locator('ul[aria-label="Values"] > li').count(), Math.min(50, rows.length));
    await page.getByLabel("Sort by").selectOption("value -1");
    await page.waitForFunction((v) => document.querySelector('ul[aria-label="Values"] > li')?.innerText.includes(v), `${Math.max(...rows.filter((r) => r.property === "activation_energy").map((r) => Number(r.value)))} eV`);
    same("sideways scroll on a phone", await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth)), 0);
    const small = await page.evaluate(() => [...document.querySelectorAll("#main form :is(input,select,button,a)")].filter((e) => e.offsetWidth && e.offsetHeight < 44).map((e) => e.textContent.slice(0, 30)));
    same("controls too small for a finger", small, []);
    await page.context().close();
  };

  const broken = async () => {
    for (const [what, options] of [["a file that is missing", { body: "", status: 404 }], ["a file without a column", { body: source.replace("transport_component", "component") }]]) {
      const page = await open(options);
      await page.locator('#main [role="alert"]').waitFor().catch(() => say(`${what} gives no message`));
      await page.context().close();
    }
  };

  const large = async () => {
    const n = 30_000;
    const many = Array.from({ length: n }, (_, i) => {
      const r = rows[i % rows.length];
      return { ...r, material_formula: `${r.material_formula}-S${i}`, value: String(Number(r.value) * (1 + ((i * 7919) % n) / n)), title: `${r.title} ${i % 2500}` };
    });
    const page = await open({ body: toCsv(columns, many) });
    await count(page, n);
    if ((await page.locator("tbody tr").count()) !== 50) say("30,000 rows: more than one page of rows is drawn");
    const times = await page.evaluate(async () => { // from the action to the new rows on the screen
      const status = () => document.querySelector('p[role="status"]').textContent;
      const first = () => document.querySelector("tbody tr").textContent;
      const until = async (act, done) => {
        const start = performance.now();
        act();
        while (!done()) {
          if (performance.now() - start > 10_000) throw new Error("no answer in 10 s");
          await new Promise(requestAnimationFrame);
        }
        return Math.round(performance.now() - start);
      };
      const type = (label, value) => {
        const input = [...document.querySelectorAll("label")].find((l) => l.textContent === label).control;
        Object.getOwnPropertyDescriptor(input.constructor.prototype, "value").set.call(input, value);
        input.dispatchEvent(new Event(input.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
      };
      const before = first();
      return {
        search: await until(() => type("Search", "S29999"), () => status().startsWith("1 of")),
        clear: await until(() => type("Search", ""), () => status().startsWith("30,000 of")),
        filter: await until(() => type("Property", "activation_energy"), () => !status().startsWith("30,000 of")),
        sort: await until(() => [...document.querySelectorAll("th button")].find((b) => b.textContent === "Value").click(), () => document.querySelector("th[aria-sort]") && first() !== before),
      };
    });
    for (const [what, ms] of Object.entries(times)) if (ms > 1500) say(`30,000 rows: ${what} takes ${ms} ms`);
    await page.getByRole("button", { name: "Next" }).click();
    await page.waitForFunction(() => document.querySelector('p[role="status"]').textContent.includes("page 2 of"));
    await page.context().close();
    return times;
  };

  const [times] = await Promise.all([large(), ...[everyFilter, sorting, phone, broken].map((test) => test())].map((t, i) =>
    t.catch((e) => { say(`test ${i + 1} stopped: ${e.message.split("\n")[0]}`); return {}; })));
  return `✓ the table of values: every filter, sorting, keyboard, phone, downloads; 30,000 rows in ms: ${JSON.stringify(times)}`;
}
