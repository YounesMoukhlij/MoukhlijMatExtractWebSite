"use client";

import { Formula, Pill } from "./ui";
import { useI18n } from "./i18n";
import { papers, records, type DemoRecord } from "@/lib/demo";
import { fmt } from "@/lib/i18n/en";
import { site } from "@/lib/site";
import { FlagIcon } from "./Icons";

/* The five parts, as a flow. HTML, so it reflows to one column on a phone. ------------------- */

function Node({
  title,
  sub,
  cmd,
  input,
  output,
  inLabel,
  outLabel,
}: {
  title: string;
  sub: string;
  cmd: string;
  input?: string;
  output?: string;
  inLabel: string;
  outLabel: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/15 bg-surface shadow-[var(--shadow)]">
      {input && (
        <p className="border-b border-dashed border-rule-strong bg-paper px-4 py-2 text-[0.75rem] text-muted">
          <span className="font-mono text-[0.68rem] uppercase tracking-wider text-muted">{inLabel} · </span>
          {input}
        </p>
      )}
      <div className="px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[0.95rem] font-semibold text-ink">{title}</p>
          <p className="whitespace-nowrap font-mono text-[0.72rem] text-ink-2">{cmd}</p>
        </div>
        <p className="mt-1 text-[0.82rem] leading-snug text-muted">{sub}</p>
      </div>
      {output && (
        <p className="border-t border-accent/20 bg-accent-soft px-4 py-2 text-[0.75rem] text-accent">
          <span className="font-mono text-[0.68rem] uppercase tracking-wider">{outLabel} · </span>
          {output}
        </p>
      )}
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center text-muted ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-5 w-5 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h15M14 7l5 5-5 5" />
      </svg>
    </div>
  );
}

export function PipelineDiagram() {
  const { t } = useI18n();
  const p = t.home.pipe;
  const io = { inLabel: p.in, outLabel: p.out };
  return (
    <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_minmax(0,0.7fr)_auto_1fr]">
      <div className="grid gap-3">
        <Node {...io} title={p.p1[0]} cmd="mme-local" input={p.p1[1]} sub={p.p1[2]} />
        <Node {...io} title={p.p2[0]} cmd="mme-web" input={p.p2[1]} sub={p.p2[2]} />
      </div>
      <Arrow />
      <div className="rounded-xl border-2 border-ink/80 bg-surface px-4 py-5 text-center">
        <p className="font-display text-xl text-ink">{p.db[0]}</p>
        <p className="mt-1.5 text-[0.8rem] leading-snug text-muted">{p.db[1]}</p>
        <p className="mt-2 text-[0.8rem] leading-snug text-ink-2">{p.db[2]}</p>
      </div>
      <Arrow />
      <div className="grid gap-3">
        <Node {...io} title={p.p3[0]} cmd="mme-classify" sub={p.p3[1]} output={p.p3[2]} />
        <Node {...io} title={p.p4[0]} cmd="mme-rank" sub={p.p4[1]} output={p.p4[2]} />
        <Node {...io} title={p.p5[0]} cmd="mme-ml-export" sub={p.p5[1]} output={p.p5[2]} />
      </div>
    </div>
  );
}

/* One extracted record, and where it came from ----------------------------------------------- */

function Field({ k, v, mono = false }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-rule py-2 first:border-t-0">
      <dt className="font-mono text-[0.72rem] text-muted">{k}</dt>
      <dd className={`text-end text-[0.82rem] text-ink ${mono ? "font-mono" : ""}`}>{v}</dd>
    </div>
  );
}

export function ProvenanceCard({ record = records[1] }: { record?: DemoRecord }) {
  const { t } = useI18n();
  const paper = papers[record.paper];
  return (
    <div className="relative">
      {/* a row of the database, as the program writes it: left to right in every language */}
      <div dir="ltr" className="rounded-[24px] bg-surface shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3">
          <span className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
            activation_energy.csv<span className="hidden sm:inline"> · 1 row</span>
          </span>
          <span className="whitespace-nowrap"><Pill tone="good">needs_check: {record.needsCheck}</Pill></span>
        </div>
        <div className="px-5 pt-5">
          <p className="text-xs text-muted">material_formula</p>
          <p className="mt-1 font-display text-2xl text-ink">
            <Formula>{record.material}</Formula>
          </p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl tracking-tight text-ink tabular-nums">{record.value.toFixed(2)}</span>
            <span className="text-lg text-ink-2">eV</span>
            <span className="ms-auto text-xs text-muted">confidence {record.confidence}</span>
          </p>
        </div>
        <dl className="mt-4 px-5 pb-2">
          <Field k="energy_kind" v={record.kind} mono />
          <Field k="transport_component" v={record.component} mono />
          <Field k="data_origin" v={record.origin} mono />
          <Field k="attribution" v={record.attribution} mono />
          <Field k="temperature" v={record.temperature} />
        </dl>
        <div className="m-2 rounded-xl bg-surface-2 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-accent">{t.home.provenanceSource}</p>
          <p className="mt-1.5 text-[0.84rem] font-medium text-ink">
            <span dir="ltr">{record.source}</span> · {t.home.page} {record.page}
          </p>
          <p className="mt-1 text-[0.8rem] leading-snug text-ink-2">
            {paper.authors} <span className="italic">{paper.journal}</span> ({paper.year}).{" "}
            <a className="text-accent underline decoration-accent/30 underline-offset-2" href={`https://doi.org/${paper.doi}`}>
              doi:{paper.doi}
            </a>
          </p>
          <p className="mt-2.5 border-s-2 border-rule-strong ps-3 text-[0.78rem] italic leading-snug text-muted">
            “{record.sentence}”
          </p>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        {fmt(t.home.provenanceNote, { version: site.version })}
      </p>
    </div>
  );
}

/* The worked example, value by value ----------------------------------------------------------- */

function formatValue(r: DemoRecord) {
  if (r.property === "Ea") return `${r.value < 0.2 ? r.value.toFixed(3) : r.value.toFixed(2)} eV`;
  const exp = Math.floor(Math.log10(r.value));
  const mant = Number((r.value / 10 ** exp).toFixed(3));
  return (
    <>
      {mant === 1 ? "" : `${mant} × `}10
      <sup>{String(exp).replace("-", "−")}</sup> S cm<sup>−1</sup>
    </>
  );
}

export function WorkedExampleTable() {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto rounded-[20px] bg-surface shadow-[var(--shadow)]">
      <table className="w-full min-w-[52rem] border-collapse text-sm">
        <thead>
          <tr className="bg-surface-2 text-start text-ink">
            {t.home.tableHead.map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap border-b border-rule-strong px-4 py-2.5 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(["garnet", "argyrodite"] as const).map((p) => (
            <PaperRows key={p} paper={p} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaperRows({ paper }: { paper: keyof typeof papers }) {
  const { t } = useI18n();
  const meta = papers[paper];
  const rows = records.filter((r) => r.paper === paper);
  return (
    <>
      <tr className="border-t border-rule-strong bg-paper/60">
        <td colSpan={6} className="px-4 py-2.5 text-[0.8rem] text-ink-2">
          <span className="font-medium text-ink">{meta.authors}</span> <span className="italic">{meta.journal}</span> ({meta.year}) ·{" "}
          <a className="text-accent underline decoration-accent/35 underline-offset-2" href={`https://doi.org/${meta.doi}`}>doi:{meta.doi}</a> · CC BY 4.0
        </td>
      </tr>
      {rows.map((r, i) => (
        <tr key={i} className="border-t border-rule align-top">
          <td className="whitespace-nowrap px-4 py-2.5 text-ink"><Formula>{r.material}</Formula></td>
          <td className="px-4 py-2.5 text-ink-2">{r.property === "Ea" ? <>E<sub>a</sub></> : t.home.sigma}</td>
          <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink">
            {formatValue(r)}
            {r.reportedAs && <span className="block text-xs text-muted">{t.home.reportedAs} {r.reportedAs}</span>}
          </td>
          <td className="min-w-[13rem] px-4 py-2.5 text-xs text-ink-2">
            {r.source}
            <span className="block text-muted">{t.home.page} {r.page} · {t.home.conf} {r.confidence}</span>
          </td>
          <td className="px-4 py-2.5">
            <Pill tone={r.attribution === "cited" ? "neutral" : "accent"}>{r.attribution}</Pill>
          </td>
          <td className="min-w-[10rem] px-4 py-2.5 text-xs">
            {r.needsCheck !== "no" ? (
              <span className="inline-flex items-start gap-1 text-warn">
                <FlagIcon className="mt-px h-3.5 w-3.5 shrink-0" />
                {r.needsCheck.replace(/^yes: /, "")}
              </span>
            ) : (
              <span className="text-muted">—</span>
            )}
          </td>
        </tr>
      ))}
    </>
  );
}
