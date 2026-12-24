"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Formula, Pill } from "./ui";
import { kelvin, parseCsv, plain, requiredColumns, scientific, toCsv, type Row } from "@/lib/explore";

const PAGE = 50; // rows drawn at once: the table stays fast whatever the size of the file

const names: Record<string, Record<string, string>> = {
  property: {
    activation_energy: "Activation energy", ionic_conductivity: "Ionic conductivity",
    electronic_conductivity: "Electronic conductivity", diffusion_coefficient: "Diffusion coefficient",
  },
  transport_component: { bulk: "Bulk", grain_boundary: "Grain boundary", total: "Total", surface: "Surface" },
  data_origin: { experimental: "Measured", simulation: "Computed" },
  checked: { yes: "Checked by hand", no: "Not checked" },
};
// Always offered, even when the file has none: "0 values" is an answer too.
const always: Record<string, string[]> = {
  property: Object.keys(names.property), transport_component: ["bulk", "grain_boundary", "total"],
  data_origin: ["experimental", "simulation"], checked: ["yes", "no"], element: [], mobile_ion: [],
};
const label = (kind: string, value: string) => names[kind]?.[value] ?? value.replaceAll("_", " ");
const number = (n: number) => n.toLocaleString("en-US");

type Entry = { row: Row; at: number; text: string; formula: string; elements: string[]; value: number; kelvin: number; checked: "yes" | "no"; order: number };
type Data = { columns: string[]; entries: Entry[]; options: Record<string, [string, number][]>; materials: string[] };
type Filters = { search: string; material: string; element: string; mobile_ion: string; property: string; transport_component: string; data_origin: string; checked: string };
type SortKey = "material" | "value" | "temperature" | "page" | "year";
const noFilter: Filters = { search: "", material: "", element: "", mobile_ion: "", property: "", transport_component: "", data_origin: "", checked: "" };

function load(text: string): Data {
  const { columns, rows } = parseCsv(text);
  const lacking = requiredColumns.filter((c) => !columns.includes(c));
  if (lacking.length) throw new Error(`the file has no column ${lacking.join(", ")}`);
  const counts: Record<string, Map<string, number>> = Object.fromEntries(Object.entries(always).map(([k, v]) => [k, new Map(v.map((x) => [x, 0]))]));
  const add = (kind: string, value: string) => value && counts[kind].set(value, (counts[kind].get(value) ?? 0) + 1);
  const properties = Object.keys(names.property);
  const entries = rows.map((row, at): Entry => {
    const elements = row.elements ? row.elements.split(" ") : [];
    const checked = row.checked_by_hand.startsWith("yes") ? "yes" : "no";
    elements.forEach((e) => add("element", e));
    add("mobile_ion", row.mobile_ion);
    add("property", row.property);
    add("transport_component", row.transport_component);
    add("data_origin", row.data_origin);
    add("checked", checked);
    return {
      row, at, elements, checked,
      formula: plain(row.material_formula),
      text: [row.material_formula, row.structure, row.title, row.authors, row.journal, row.year, row.doi].map((s) => plain(s ?? "")).join("\n"),
      value: row.value.trim() === "" ? NaN : Number(row.value),
      kelvin: kelvin(row.temperature),
      order: (properties.indexOf(row.property) + 1 || properties.length + 1),
    };
  });
  const options = Object.fromEntries(
    Object.entries(counts).map(([kind, m]) => [kind, always[kind].length ? [...m] : [...m].sort((a, b) => a[0].localeCompare(b[0], "en"))]),
  );
  return { columns, entries, options, materials: [...new Set(rows.map((r) => r.material_formula))].filter(Boolean).sort() };
}

const compareText = new Intl.Collator("en", { numeric: true }).compare;
/** Missing values stay last in both directions. */
const byNumber = (a: number, b: number, sign: number) =>
  Number.isNaN(a) || Number.isNaN(b) ? Number(Number.isNaN(a)) - Number(Number.isNaN(b)) : (a - b) * sign;

function sorted(entries: Entry[], key: SortKey, sign: number): Entry[] {
  const compare: Record<SortKey, (a: Entry, b: Entry) => number> = {
    material: (a, b) => compareText(a.row.material_formula, b.row.material_formula) * sign,
    // eV and S/cm have no common scale: the values are sorted within each property
    value: (a, b) => a.order - b.order || byNumber(a.value, b.value, sign),
    temperature: (a, b) => byNumber(a.kelvin, b.kelvin, sign),
    page: (a, b) => byNumber(parseInt(a.row.page), parseInt(b.row.page), sign),
    year: (a, b) => byNumber(parseInt(a.row.year), parseInt(b.row.year), sign) || compareText(a.row.title, b.row.title),
  };
  return [...entries].sort((a, b) => compare[key](a, b) || a.at - b.at);
}

function Value({ row }: { row: Row }) {
  const { digits, power } = scientific(row.value);
  return (
    <span className="whitespace-nowrap font-medium tabular-nums text-ink">
      {digits}
      {power !== null && <> × 10<sup>{String(power).replace("-", "−")}</sup></>} {row.unit}
    </span>
  );
}

const isAssumed = (row: Row, field: string) => (row.assumed ?? "").split(" ").includes(field);
function Assumed({ row, field }: { row: Row; field: string }) {
  return isAssumed(row, field) ? <span className="text-xs text-muted"> (assumed)</span> : null;
}

function Kind({ row }: { row: Row }) {
  return (
    <>
      <span className="block">
        {label("transport_component", row.transport_component) || "—"}
        <Assumed row={row} field="component" />
      </span>
      <span className="block text-xs text-muted">
        {label("data_origin", row.data_origin)}
        {row.attribution === "cited" ? " · cited from another paper" : ""}
      </span>
    </>
  );
}

function Where({ row }: { row: Row }) {
  return (
    <>
      <span className="block">{row.page ? `Page ${row.page}` : "—"}</span>
      <span className="block text-xs text-muted">{row.source.split(/,\s*row:|\s*\|/)[0]}</span>
    </>
  );
}

function Paper({ row }: { row: Row }) {
  const name = row.authors ? `${row.authors.split(/,| et al/)[0]} et al. (${row.year})` : row.year || "Paper";
  return (
    <>
      <span className="block">{name}</span>
      {row.doi ? (
        <a
          href={`https://doi.org/${row.doi}`}
          title={row.title}
          className="break-words text-xs text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent"
        >
          {row.doi}
        </a>
      ) : (
        <span className="block text-xs text-muted">no DOI</span>
      )}
    </>
  );
}

function Checks({ row }: { row: Row }) {
  const checked = row.checked_by_hand.startsWith("yes");
  const flag = /^yes(?::\s*(.*))?$/.exec(row.needs_check);
  return (
    <span className="flex flex-col items-start gap-1">
      <Pill tone={checked ? "good" : "neutral"}>{checked ? (row.checked_by_hand.includes("corrected") ? "Checked, corrected" : "Checked") : "Not checked"}</Pill>
      {!checked && flag && <span className="text-xs leading-snug text-warn">Flagged{flag[1] ? `: ${flag[1]}` : ""}</span>}
    </span>
  );
}

const field = "h-11 w-full rounded-xl border border-rule-strong bg-surface px-3 text-[0.95rem] text-ink placeholder:text-muted";
const button = "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/20 px-5 text-[0.93rem] font-medium text-ink transition hover:border-ink/50 disabled:opacity-40 disabled:hover:border-ink/20";

/** The table of values: it reads the CSV in the browser, so searching and sorting need no server. */
export function Explorer({ src, fileName }: { src: string; fileName: string }) {
  const id = useId();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState<Filters>(noFilter);
  const [sort, setSort] = useState<{ key: SortKey; sign: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const results = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    setError("");
    fetch(src, { signal: stop.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`the server answered ${r.status}`);
        return r.text();
      })
      .then((text) => setData(load(text)))
      .catch((e: Error) => e.name !== "AbortError" && setError(e.message));
    return () => stop.abort();
  }, [src, attempt]);

  const wanted = useDeferredValue(filters); // typing stays smooth while a large table is filtered
  const ordered = useMemo(() => (data ? (sort ? sorted(data.entries, sort.key, sort.sign) : data.entries) : []), [data, sort]);
  const shown = useMemo(() => {
    const words = wanted.search.trim().split(/\s+/).map(plain).filter(Boolean);
    const material = plain(wanted.material);
    return ordered.filter(
      (e) =>
        (!material || e.formula.includes(material)) &&
        (!wanted.element || e.elements.includes(wanted.element)) &&
        (!wanted.mobile_ion || e.row.mobile_ion === wanted.mobile_ion) &&
        (!wanted.property || e.row.property === wanted.property) &&
        (!wanted.transport_component || e.row.transport_component === wanted.transport_component) &&
        (!wanted.data_origin || e.row.data_origin === wanted.data_origin) &&
        (!wanted.checked || e.checked === wanted.checked) &&
        words.every((w) => e.text.includes(w)),
    );
  }, [ordered, wanted]);
  const suggestions = useMemo(() => {
    const typed = plain(wanted.material);
    return (data?.materials ?? []).filter((m) => plain(m).includes(typed)).slice(0, 40);
  }, [data, wanted.material]);

  if (error)
    return (
      <div role="alert" className="rounded-[22px] bg-bad-soft px-6 py-5 text-[0.95rem] leading-relaxed text-ink-2">
        <p className="font-semibold text-bad">The table could not be loaded</p>
        <p className="mt-1.5">
          {error}. <a className="text-accent underline underline-offset-2" href={src} download={fileName}>Download the CSV</a> instead, or{" "}
          <button type="button" className="text-accent underline underline-offset-2" onClick={() => setAttempt((n) => n + 1)}>try again</button>.
        </p>
      </div>
    );
  if (!data) return <p role="status" className="py-16 text-center text-muted">Loading the values…</p>;

  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const current = Math.min(page, pages - 1);
  const visible = shown.slice(current * PAGE, (current + 1) * PAGE);
  const filtering = Object.values(filters).some(Boolean);
  const set = (change: Partial<Filters>) => { setFilters((f) => ({ ...f, ...change })); setPage(0); };
  const sortBy = (key: SortKey) => { setSort((s) => ({ key, sign: s?.key === key && s.sign === 1 ? -1 : 1 })); setPage(0); };
  const turn = (to: number) => { setPage(to); results.current?.focus(); results.current?.scrollIntoView({ block: "start" }); };
  const saveShown = () => {
    const url = URL.createObjectURL(new Blob(["\ufeff" + toCsv(data.columns, shown.map((e) => e.row))], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: fileName.replace(/\.csv$/, "-filtered.csv") });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const select = (kind: Exclude<keyof Filters, "search" | "material">, title: string, any: string) => (
    <div>
      <label htmlFor={`${id}-${kind}`} className="mb-1.5 block text-sm font-medium text-ink">{title}</label>
      <select id={`${id}-${kind}`} className={field} value={filters[kind]} onChange={(e) => set({ [kind]: e.target.value })}>
        <option value="">{any}</option>
        {data.options[kind].map(([value, n]) => (
          <option key={value} value={value}>{label(kind, value)} ({number(n)})</option>
        ))}
      </select>
    </div>
  );
  const heading = (key: SortKey, title: string) => {
    const on = sort?.key === key;
    const Icon = !on ? ArrowUpDown : sort.sign === 1 ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={on ? (sort.sign === 1 ? "ascending" : "descending") : undefined} className="px-2 py-2 font-medium">
        <button type="button" onClick={() => sortBy(key)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-ink hover:bg-ink/[0.05]">
          {title}
          <Icon className={`h-3.5 w-3.5 shrink-0 ${on ? "" : "text-muted"}`} aria-hidden="true" />
        </button>
      </th>
    );
  };
  const plainHeading = (title: string) => <th scope="col" className="px-4 py-2 font-medium text-ink">{title}</th>;

  return (
    <div>
      <form role="search" aria-label="Filter the values" onSubmit={(e) => e.preventDefault()} className="rounded-[24px] bg-surface p-5 shadow-[var(--shadow)] sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-search`} className="mb-1.5 block text-sm font-medium text-ink">Search</label>
            <input id={`${id}-search`} type="search" className={field} placeholder="Material, structure, author, title or DOI" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor={`${id}-material`} className="mb-1.5 block text-sm font-medium text-ink">Material</label>
            <input id={`${id}-material`} list={`${id}-materials`} autoComplete="off" spellCheck={false} className={field} placeholder="e.g. Li7La3Zr2O12" value={filters.material} onChange={(e) => set({ material: e.target.value })} />
            <datalist id={`${id}-materials`}>{suggestions.map((m) => <option key={m} value={m} />)}</datalist>
          </div>
          {select("element", "Contains the element", "Any element")}
          {select("property", "Property", "All properties")}
          {select("mobile_ion", "Mobile ion", "Any ion")}
          {select("transport_component", "Part of the sample", "Bulk, grain boundary or total")}
          {select("data_origin", "Measured or computed", "Both")}
          {select("checked", "Checked by hand", "Checked or not")}
          <div className="md:hidden">
            <label htmlFor={`${id}-sort`} className="mb-1.5 block text-sm font-medium text-ink">Sort by</label>
            <select
              id={`${id}-sort`}
              className={field}
              value={sort ? `${sort.key} ${sort.sign}` : ""}
              onChange={(e) => {
                const [key, sign] = e.target.value.split(" ");
                setSort(key ? { key: key as SortKey, sign: Number(sign) as 1 | -1 } : null);
                setPage(0);
              }}
            >
              <option value="">Order of the file</option>
              <option value="material 1">Material, A to Z</option>
              <option value="material -1">Material, Z to A</option>
              <option value="value 1">Value, lowest first</option>
              <option value="value -1">Value, highest first</option>
              <option value="temperature 1">Temperature, lowest first</option>
              <option value="temperature -1">Temperature, highest first</option>
              <option value="page 1">Page, first to last</option>
              <option value="page -1">Page, last to first</option>
              <option value="year -1">Paper, newest first</option>
              <option value="year 1">Paper, oldest first</option>
            </select>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href={src} download={fileName} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[0.93rem] font-medium text-paper transition hover:opacity-90">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download all values (CSV)
          </a>
          {filtering && (
            <>
              <button type="button" className={button} onClick={saveShown} disabled={!shown.length}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download the filtered values
              </button>
              <button type="button" className={button} onClick={() => { setFilters(noFilter); setPage(0); }}>Clear the filters</button>
            </>
          )}
        </div>
      </form>

      <p ref={results} tabIndex={-1} role="status" className="scroll-mt-24 pb-4 pt-8 text-[0.95rem] text-ink-2 outline-none">
        <b className="text-ink">{number(shown.length)}</b> of {number(data.entries.length)} values
        {pages > 1 && <> · page {number(current + 1)} of {number(pages)}</>}
        {sort?.key === "value" && !filters.property && <> · sorted within each property, since eV and S/cm cannot be compared</>}
      </p>

      {!shown.length && <p className="rounded-[24px] bg-surface p-8 text-center text-ink-2 shadow-[var(--shadow)]">No value matches these filters.</p>}

      {visible.length > 0 && (
        <>
          <div tabIndex={0} role="region" aria-label="Values" className="hidden overflow-x-auto rounded-[24px] bg-surface shadow-[var(--shadow)] md:block">
            <table className="w-full min-w-[66rem] border-collapse text-start text-sm text-ink-2">
              <caption className="sr-only">Values extracted from papers. The buttons in the headings sort the table.</caption>
              <thead className="border-b border-rule text-start text-[0.82rem] [&_th]:text-start">
                <tr>
                  {heading("material", "Material")}
                  {heading("value", "Value")}
                  {heading("temperature", "Temperature")}
                  {plainHeading("What it is")}
                  {heading("page", "Where")}
                  {heading("year", "Paper")}
                  {plainHeading("Checked")}
                </tr>
              </thead>
              <tbody>
                {visible.map((e) => (
                  <tr key={e.at} className="border-b border-rule align-top last:border-0">
                    <th scope="row" className="max-w-[16rem] px-4 py-3 text-start font-medium text-ink">
                      <Formula>{e.row.material_formula || "not known"}</Formula>
                      {e.row.mobile_ion && <span className="block text-xs font-normal text-muted">mobile ion {e.row.mobile_ion}</span>}
                    </th>
                    <td className="px-4 py-3"><Value row={e.row} /><span className="block text-xs text-muted">{label("property", e.row.property)}</span></td>
                    <td className="px-4 py-3">{e.row.temperature || "—"}<Assumed row={e.row} field="temperature" /></td>
                    <td className="px-4 py-3"><Kind row={e.row} /></td>
                    <td className="px-4 py-3"><Where row={e.row} /></td>
                    <td className="min-w-[13rem] max-w-[16rem] px-4 py-3"><Paper row={e.row} /></td>
                    <td className="max-w-[11rem] px-4 py-3"><Checks row={e.row} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul aria-label="Values" className="space-y-3 md:hidden">
            {visible.map((e) => (
              <li key={e.at} className="rounded-[20px] bg-surface p-5 text-sm text-ink-2 shadow-[var(--shadow)]">
                <p className="break-words text-base font-medium text-ink"><Formula>{e.row.material_formula || "not known"}</Formula></p>
                <p className="mt-1 text-base"><Value row={e.row} /> <span className="text-sm text-muted">{label("property", e.row.property)}</span></p>
                <dl className="mt-3 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 [&_dt]:text-muted">
                  <dt>Temperature</dt><dd>{e.row.temperature || "—"}<Assumed row={e.row} field="temperature" /></dd>
                  {e.row.mobile_ion && <><dt>Mobile ion</dt><dd>{e.row.mobile_ion}</dd></>}
                  <dt>What it is</dt><dd><Kind row={e.row} /></dd>
                  <dt>Where</dt><dd><Where row={e.row} /></dd>
                  <dt>Paper</dt><dd><Paper row={e.row} /></dd>
                  <dt>Checked</dt><dd><Checks row={e.row} /></dd>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Pages of the table" className="mt-6 flex items-center justify-center gap-3">
          <button type="button" className={button} disabled={current === 0} onClick={() => turn(current - 1)}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />Previous
          </button>
          <span className="text-sm tabular-nums text-ink-2">{number(current + 1)} / {number(pages)}</span>
          <button type="button" className={button} disabled={current === pages - 1} onClick={() => turn(current + 1)}>
            Next<ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
