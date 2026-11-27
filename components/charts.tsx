"use client";

import { useState } from "react";
import { Formula } from "./ui";
import { useI18n } from "./i18n";

/* Shared pieces ------------------------------------------------------------------------------- */

function Legend({ items }: { items: { label: string; color: string; shape?: "dot" | "bar" }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-2">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2">
          <span
            className={it.shape === "bar" ? "h-2.5 w-3.5 rounded-[3px]" : "h-2.5 w-2.5 rounded-full"}
            style={{ background: it.color }}
            aria-hidden="true"
          />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

function Axis({ ticks, format, min, max }: { ticks: number[]; format: (v: number) => string; min: number; max: number }) {
  return (
    <div className="relative h-6 text-[0.7rem] tabular-nums text-muted">
      {ticks.map((t) => (
        <span
          key={t}
          className={`absolute top-1 whitespace-nowrap ${t === max ? "-translate-x-full" : t === min ? "" : "-translate-x-1/2"}`}
          style={{ left: `${((t - min) / (max - min)) * 100}%` }}
        >
          {format(t)}
        </span>
      ))}
    </div>
  );
}

function Grid({ ticks, min, max }: { ticks: number[]; min: number; max: number }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {ticks.map((t) => (
        <span
          key={t}
          className="absolute inset-y-0 w-px"
          style={{ left: `${((t - min) / (max - min)) * 100}%`, background: "var(--grid)" }}
        />
      ))}
    </div>
  );
}

function Tip({ children, left }: { children: React.ReactNode; left: number }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-[16rem] -translate-x-1/2 rounded-lg border border-rule bg-surface px-3 py-2 text-xs leading-relaxed text-ink-2 shadow-[var(--shadow)]"
      style={{ left: `clamp(7rem, ${left}%, calc(100% - 7rem))` }}
    >
      {children}
    </div>
  );
}

function TableView({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  const { t } = useI18n();
  return (
    <details className="mt-5 text-sm">
      <summary className="cursor-pointer select-none text-xs font-medium text-muted hover:text-ink">{t.common.showTable}</summary>
      <div className="mt-3 overflow-x-auto rounded-lg border border-rule">
        <table className="w-full text-xs">
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} className="bg-surface-2 px-3 py-2 text-left font-semibold text-ink">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-rule">
                {r.map((c, j) => (
                  <td key={j} className="px-3 py-2 tabular-nums text-ink-2">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* Precision of activation energies: two audit rounds, point + 95 % Wilson interval ------------- */

const precision = [
  { round: "Round F", n: 76, strict: [37, 27, 48], lenient: [62, 51, 72] },
  { round: "Round G", sub: "after fixing what F showed", n: 82, strict: [41, 31, 52], lenient: [57, 47, 67] },
];

export function PrecisionChart() {
  return (
    <div dir="ltr">
      <PrecisionInner />
    </div>
  );
}

function PrecisionInner() {
  const [hover, setHover] = useState<string | null>(null);
  const ticks = [0, 25, 50, 75, 100];
  const series = [
    { key: "strict", label: "Fully correct (all five fields)", color: "var(--series-1)" },
    { key: "lenient", label: "Correct if doubtful cases are right", color: "var(--series-2)" },
  ] as const;

  return (
    <div>
      <Legend items={series.map((s) => ({ label: s.label, color: s.color }))} />
      <div className="mt-6 space-y-7">
        {precision.map((r) => (
          <div key={r.round} className="grid grid-cols-[5.5rem_1fr] items-center gap-4 sm:grid-cols-[9rem_1fr]">
            <div className="text-sm">
              <p className="font-medium text-ink">{r.round}</p>
              <p className="text-xs text-muted">{r.n} values{r.sub ? ` · ${r.sub}` : ""}</p>
            </div>
            <div className="relative h-16">
              <Grid ticks={ticks} min={0} max={100} />
              {series.map((s, si) => {
                const [p, lo, hi] = r[s.key];
                const id = `${r.round}-${s.key}`;
                const top = si === 0 ? "30%" : "70%";
                return (
                  <div
                    key={s.key}
                    className="absolute inset-x-0 h-7 -translate-y-1/2 cursor-default"
                    style={{ top }}
                    onMouseEnter={() => setHover(id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(id)}
                    onBlur={() => setHover(null)}
                    tabIndex={0}
                    aria-label={`${r.round}, ${s.label}: ${p} %, 95 % interval ${lo}–${hi} %`}
                  >
                    <span
                      className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded-full"
                      style={{ left: `${lo}%`, width: `${hi - lo}%`, background: s.color, opacity: 0.55 }}
                    />
                    <span className="absolute top-1/2 h-2.5 w-[2px] -translate-y-1/2" style={{ left: `${lo}%`, background: s.color }} />
                    <span className="absolute top-1/2 h-2.5 w-[2px] -translate-y-1/2" style={{ left: `${hi}%`, background: s.color }} />
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ left: `${p}%`, background: s.color, boxShadow: "0 0 0 2px var(--surface)" }}
                    />
                    <span
                      className="absolute top-1/2 -translate-y-1/2 pl-2 text-xs font-medium tabular-nums text-ink"
                      style={{ left: `${hi}%` }}
                    >
                      {p} %
                    </span>
                    {hover === id && (
                      <Tip left={p}>
                        <span className="font-semibold text-ink">{r.round}</span> · {s.label}
                        <br />
                        {p} % of {r.n} values · 95 % Wilson interval {lo}–{hi} %
                      </Tip>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[9rem_1fr]">
        <span />
        <Axis ticks={ticks} min={0} max={100} format={(v) => `${v} %`} />
      </div>
      <TableView
        head={["Round", "Values", "Fully correct", "95 % CI", "Counting doubtful cases", "95 % CI"]}
        rows={precision.map((r) => [r.round, r.n, `${r.strict[0]} %`, `${r.strict[1]}–${r.strict[2]} %`, `${r.lenient[0]} %`, `${r.lenient[1]}–${r.lenient[2]} %`])}
      />
    </div>
  );
}

/* Recall against two curated databases -------------------------------------------------------- */

const recall = [
  { db: "OBELiX", cite: "Therrien et al., 2025", papers: 27, entries: 64, values: [35.9, 12.5, 9.4] },
  { db: "Liverpool Ionics", cite: "Hargreaves et al., 2023", papers: 11, entries: 48, values: [50.0, 6.2, 2.1] },
];
const recallSeries = [
  { label: "Material found", color: "var(--series-1)" },
  { label: "Material and value (0.1 decade)", color: "var(--series-2)" },
  { label: "Material and value (within 2 %)", color: "var(--series-3)" },
];

export function RecallChart() {
  return (
    <div dir="ltr">
      <RecallInner />
    </div>
  );
}

function RecallInner() {
  const [hover, setHover] = useState<string | null>(null);
  const max = 60;
  const ticks = [0, 20, 40, 60];
  return (
    <div>
      <Legend items={recallSeries.map((s) => ({ ...s, shape: "bar" as const }))} />
      <div className="mt-6 space-y-6">
        {recall.map((d) => (
          <div key={d.db} className="grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[9rem_1fr]">
            <div className="text-sm">
              <p className="font-medium text-ink">{d.db}</p>
              <p className="text-xs text-muted">{d.cite}</p>
              <p className="text-xs text-muted">{d.entries} entries · {d.papers} papers</p>
            </div>
            <div className="relative flex flex-col justify-center gap-[2px] py-1">
              <Grid ticks={ticks} min={0} max={max} />
              {d.values.map((v, i) => {
                const id = `${d.db}-${i}`;
                return (
                  <div
                    key={i}
                    className="relative flex h-6 items-center"
                    onMouseEnter={() => setHover(id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(id)}
                    onBlur={() => setHover(null)}
                    tabIndex={0}
                    aria-label={`${d.db}, ${recallSeries[i].label}: ${v} %`}
                  >
                    <span
                      className="relative h-5 rounded-r-[4px]"
                      style={{ width: `${(v / max) * 100}%`, background: recallSeries[i].color }}
                    />
                    <span className="pl-2 text-xs font-medium tabular-nums text-ink">{v.toFixed(1)} %</span>
                    {hover === id && (
                      <Tip left={(v / max) * 100}>
                        <span className="font-semibold text-ink">{d.db}</span> · {recallSeries[i].label}
                        <br />
                        {v.toFixed(1)} % of its {d.entries} entries
                      </Tip>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[9rem_1fr]">
        <span />
        <Axis ticks={ticks} min={0} max={max} format={(v) => `${v} %`} />
      </div>
      <TableView
        head={["Database", "Papers read", "Entries", ...recallSeries.map((s) => s.label)]}
        rows={recall.map((d) => [d.db, d.papers, d.entries, ...d.values.map((v) => `${v.toFixed(1)} %`)])}
      />
    </div>
  );
}

/* Activation-energy classes, with the materials of the worked example ------------------------- */

export type EaPoint = { material: string; ea: number; source: string; flagged?: string };

const classes = [
  { name: "Superionic", from: 0.1, to: 0.25, fill: "var(--seq-4)" },
  { name: "Performant", from: 0.25, to: 0.3, fill: "var(--seq-3)" },
  { name: "Acceptable", from: 0.3, to: 0.4, fill: "var(--seq-2)" },
  { name: "Rejected", from: 0.4, to: 0.5, fill: "var(--seq-1)" },
];

export function EaScale({ points }: { points: EaPoint[] }) {
  return (
    <div dir="ltr">
      <EaScaleInner points={points} />
    </div>
  );
}

function EaScaleInner({ points }: { points: EaPoint[] }) {
  const { t } = useI18n();
  const cls = (name: string) => t.home.classes[name as keyof typeof t.home.classes] ?? name;
  const [hover, setHover] = useState<number | null>(null);
  const min = 0.1;
  const max = 0.5;
  const x = (v: number) => ((v - min) / (max - min)) * 100;
  const ticks = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5];

  return (
    <div>
      {/* phones: the class names as a legend, the track too narrow to hold them */}
      <div className="mb-4 sm:hidden">
        <Legend items={classes.map((c) => ({ label: cls(c.name), color: c.fill, shape: "bar" as const }))} />
      </div>
      <div className="grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <span className="hidden sm:block" />
        <div className="hidden min-w-0 overflow-hidden text-[0.68rem] font-medium uppercase tracking-wide text-muted sm:flex">
          {classes.map((c) => (
            <span key={c.name} className="min-w-0 truncate px-1" style={{ width: `${x(c.to) - x(c.from)}%` }}>
              {cls(c.name)}
            </span>
          ))}
        </div>
        <span className="hidden sm:block" />
        <div className="flex h-2 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
          {classes.map((c) => (
            <span key={c.name} style={{ width: `${x(c.to) - x(c.from)}%`, background: c.fill }} />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-1">
        {points.map((p, i) => (
          <div key={i} className="grid grid-cols-1 items-center gap-x-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
            <span className="truncate pt-2 text-start text-[0.8rem] text-ink-2 sm:pt-0 sm:text-right" title={p.material}>
              <Formula>{p.material}</Formula>
            </span>
            <div
              className="relative h-9"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${p.material}: ${p.ea} eV${p.flagged ? `, flagged: ${p.flagged}` : ""}`}
            >
              <Grid ticks={[0.25, 0.3, 0.4]} min={min} max={max} />
              <span className="absolute inset-x-0 top-1/2 h-px" style={{ background: "var(--grid)" }} />
              <span
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${x(p.ea)}%`,
                  background: p.flagged ? "var(--surface)" : "var(--ink)",
                  border: p.flagged ? "2px solid var(--warn)" : "none",
                  boxShadow: "0 0 0 2px var(--surface)",
                }}
              />
              <span
                className="absolute top-1/2 -translate-y-1/2 pl-3 text-xs tabular-nums text-ink"
                style={{ left: `${x(p.ea)}%` }}
              >
                {p.ea.toFixed(2)} eV{p.flagged ? <span className="text-warn"> · {t.home.flagged}</span> : null}
              </span>
              {hover === i && (
                <Tip left={x(p.ea)}>
                  <span className="font-semibold text-ink">{p.ea} eV</span> · {p.source}
                  {p.flagged && (
                    <>
                      <br />
                      <span className="text-warn">needs_check — {p.flagged}</span>
                    </>
                  )}
                </Tip>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <span className="hidden sm:block" />
        <Axis ticks={ticks} min={min} max={max} format={(v) => v.toFixed(2)} />
      </div>
      <p className="mt-1 text-end text-[0.7rem] text-muted">{t.home.scaleAxis}</p>
      <TableView
        head={t.home.tableScale}
        rows={points.map((p) => [
          p.material,
          p.ea,
          cls(classes.find((c) => p.ea < c.to)?.name ?? "Rejected"),
          p.source,
          p.flagged ?? "—",
        ])}
      />
    </div>
  );
}
