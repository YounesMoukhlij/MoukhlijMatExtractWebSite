// The published table of values (public/data/values.csv): reading it, and what its columns hold. Used by the page
// "Explore the data", by scripts/build-data.mjs, which writes the file, and by the checks.

export type Row = Record<string, string>;

/** The columns the page needs. A file that lacks one is refused with its name; any other column is kept for the download. */
export const requiredColumns = [
  "property", "material_formula", "value", "unit", "temperature", "transport_component", "mobile_ion", "data_origin",
  "attribution", "elements", "page", "source", "needs_check", "checked_by_hand", "title", "journal", "year", "doi",
] as const;

/** Columns that quote the papers. They are never published. */
export const quotingColumns = ["sentence", "basis", "raw_value", "abstract"];

/** Reads CSV as RFC 4180 writes it: quoted fields may hold commas, quotes and line breaks. */
export function parseCsv(text: string): { columns: string[]; rows: Row[] } {
  const lines: string[][] = [];
  let line: string[] = [];
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  while (i < text.length) {
    let field = "";
    if (text[i] === '"') {
      for (i++; i < text.length; i++) {
        const end = text.indexOf('"', i);
        if (end < 0) throw new Error("a quoted field is not closed");
        field += text.slice(i, end);
        i = end + 1;
        if (text[i] !== '"') break;
        field += '"';
      }
    } else {
      const start = i;
      while (i < text.length && text[i] !== "," && text[i] !== "\n" && text[i] !== "\r") i++;
      field = text.slice(start, i);
    }
    line.push(field);
    if (text[i] === ",") {
      i++;
      if (i === text.length) line.push("");
      continue;
    }
    if (text[i] === "\r") i++;
    if (text[i] === "\n") i++;
    if (line.length > 1 || line[0] !== "") lines.push(line);
    line = [];
  }
  if (line.length) lines.push(line);
  const [columns = [], ...body] = lines;
  return { columns, rows: body.map((cells) => Object.fromEntries(columns.map((c, k) => [c, cells[k] ?? ""]))) };
}

export function toCsv(columns: string[], rows: Row[]): string {
  const cell = (v = "") => (/[",\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
  return [columns, ...rows.map((r) => columns.map((c) => r[c]))].map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n";
}

/** A temperature in kelvin, to sort by: "296.6 K", "25 °C", "293.1-343.1 K" (its start), "room temperature" (298 K). */
export function kelvin(text: string): number {
  if (/room temperature|\bRT\b/i.test(text)) return 298.15;
  const m = /(-?\d+(?:\.\d+)?)/.exec(text);
  if (!m) return NaN;
  return /°\s?C/.test(text) ? Number(m[1]) + 273.15 : Number(m[1]);
}

/** "0.00138" → { digits: "1.38", power: -3 }; "0.29" stays as it is. */
export function scientific(value: string): { digits: string; power: number | null } {
  const x = Number(value);
  if (value.trim() === "" || !Number.isFinite(x)) return { digits: value, power: null };
  if (x === 0 || (Math.abs(x) >= 0.01 && Math.abs(x) < 10000)) return { digits: String(x), power: null };
  const [digits, power] = x.toExponential().split("e");
  return { digits: String(Number(Number(digits).toPrecision(4))), power: Number(power) };
}

/** How a formula is compared: subscripts, dashes, spaces and capitals do not matter. */
export function plain(text: string): string {
  return text.normalize("NFKC").replace(/[‐‑‒–—−]/g, "-").replace(/\s+/g, "").toLowerCase();
}
