"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/i18n";

/**
 * The Arrhenius law, interactive. log10(σT) = log10(A) − Ea / (kB T ln 10): on an Arrhenius plot (against 1000/T)
 * the slope is −Ea / (1000 kB ln 10). The lines share a pivot at 100 °C, so only the slope — the activation
 * energy — changes; the prefactor A is not drawn, and the y axis says so.
 */

const KB = 8.617333e-5; // eV/K
const SLOPE_UNIT = 1000 * KB * Math.LN10; // eV per decade per (1000/T)
const X0 = 1000 / 373.15; // pivot at 100 °C
const XMIN = 2.6;
const XMAX = 3.6;
const YMIN = -3;
const YMAX = 0.25;

const classes = [
  { name: "Superionic", below: 0.25 },
  { name: "Performant", below: 0.3 },
  { name: "Acceptable", below: 0.4 },
  { name: "Rejected", below: Infinity },
];
const classOf = (ea: number) => classes.find((c) => ea < c.below)!.name;

const presets = [
  { label: "x = 50 Li₂S–P₂S₅–LiBH₄", ea: 0.166, note: "Sakuda et al., 2018" },
  { label: "Fe-garnet, x = 0.25", ea: 0.28, note: "Wagner et al., 2016" },
];

// σT = A · exp(−Ea / kB T), as native MathML (React's types do not list the MathML elements).
const EQUATION =
  '<math display="block" aria-label="sigma T equals A times exp of minus E a over k B T"><mi>σ</mi><mi>T</mi><mo>=</mo><mi>A</mi><mo>·</mo><mi>exp</mi><mo>(</mo><mo>−</mo><mfrac><msub><mi>E</mi><mi>a</mi></msub><mrow><msub><mi>k</mi><mi>B</mi></msub><mi>T</mi></mrow></mfrac><mo>)</mo></math>';

// plot geometry
const W = 560;
const H = 360;
const PAD = { l: 52, r: 74, t: 34, b: 42 };
const px = (x: number) => PAD.l + ((x - XMIN) / (XMAX - XMIN)) * (W - PAD.l - PAD.r);
const py = (y: number) => PAD.t + ((YMAX - y) / (YMAX - YMIN)) * (H - PAD.t - PAD.b);
const yAt = (ea: number, x: number) => -(ea / SLOPE_UNIT) * (x - X0);

export function Arrhenius() {
  const { t } = useI18n();
  const h = t.home;
  const [ea, setEa] = useState(0.28);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const id = useId();

  const drop = useMemo(() => Math.exp((ea / KB) * (1 / 298.15 - 1 / 358.15)), [ea]);
  const cls = h.classes[classOf(ea) as keyof typeof h.classes];

  const line = (e: number) => `M${px(XMIN)},${py(yAt(e, XMIN))} L${px(XMAX)},${py(Math.max(YMIN, yAt(e, XMAX)))}`;
  // clip lines that leave the plot at the bottom
  const endX = (e: number) => Math.min(XMAX, X0 + ((0 - YMIN) * SLOPE_UNIT) / e);

  const onMove = (ev: React.PointerEvent<SVGSVGElement>) => {
    const r = svgRef.current!.getBoundingClientRect();
    const sx = ((ev.clientX - r.left) / r.width) * W;
    const x = XMIN + ((sx - PAD.l) / (W - PAD.l - PAD.r)) * (XMAX - XMIN);
    setHoverX(x >= XMIN && x <= endX(ea) ? x : null);
  };

  const tempTicks = [100, 75, 50, 25];
  const hy = hoverX !== null ? yAt(ea, hoverX) : 0;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <div>
        <p className="text-[1.05rem] leading-relaxed text-ink-2">{h.arrIntro}</p>
        <div className="mt-8 rounded-[22px] bg-surface px-6 py-6 shadow-[var(--shadow)]">
          <div dir="ltr" className="text-[1.5rem] text-ink" dangerouslySetInnerHTML={{ __html: EQUATION }} />
          <p className="mt-4 text-center text-xs text-muted">{h.arrLegend}</p>
        </div>

        <div className="mt-8">
          <label htmlFor={`${id}-ea`} className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">{h.arrEa}</span>
            <span dir="ltr" className="text-[2rem] font-medium tracking-tight text-ink tabular-nums">
              {ea.toFixed(3)} <span className="text-base text-muted">eV</span>
            </span>
          </label>
          <input
            id={`${id}-ea`}
            type="range"
            min={0.1}
            max={0.6}
            step={0.001}
            value={ea}
            onChange={(e) => setEa(Number(e.target.value))}
            dir="ltr"
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-ink/10 accent-[var(--series-1)]"
            aria-valuetext={`${ea.toFixed(3)} electronvolts, ${cls}`}
          />
          <div dir="ltr" className="mt-2 flex justify-between text-[0.7rem] tabular-nums text-muted">
            <span>0.10</span>
            <span>0.25</span>
            <span>0.40</span>
            <span>0.60 eV</span>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface px-4 py-3.5 shadow-[var(--shadow)]">
              <dt className="text-xs text-muted">{h.arrClass}</dt>
              <dd className="mt-1 text-lg font-medium text-ink">{cls}</dd>
            </div>
            <div className="rounded-2xl bg-surface px-4 py-3.5 shadow-[var(--shadow)]">
              <dt className="text-xs text-muted">{h.arrDrop}</dt>
              <dd dir="ltr" className="mt-1 text-start text-lg font-medium text-ink tabular-nums">÷ {drop < 100 ? drop.toFixed(1) : Math.round(drop).toLocaleString("en-US")}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setEa(p.ea)}
                dir="ltr"
                className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                  Math.abs(ea - p.ea) < 0.001 ? "bg-ink text-paper" : "bg-ink/[0.05] text-ink-2 hover:bg-ink/10"
                }`}
              >
                {p.label} · {p.ea} eV <span className="opacity-60">({p.note})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <figure data-reveal className="rounded-[28px] bg-surface p-4 shadow-[var(--shadow)] sm:p-6">
        <div dir="ltr">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          role="img"
          aria-label={`Arrhenius plot: log of sigma T against 1000 over T, slope set by an activation energy of ${ea.toFixed(3)} eV`}
          onPointerMove={onMove}
          onPointerLeave={() => setHoverX(null)}
        >
          {/* grid */}
          {[0, -1, -2, -3].map((y) => (
            <g key={y}>
              <line x1={PAD.l} x2={W - PAD.r} y1={py(y)} y2={py(y)} stroke="var(--grid)" strokeWidth={1} />
              <text x={PAD.l - 10} y={py(y) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
                {y === 0 ? "0" : `−${-y}`}
              </text>
            </g>
          ))}
          {[2.6, 2.8, 3.0, 3.2, 3.4, 3.6].map((x) => (
            <text key={x} x={px(x)} y={H - PAD.b + 18} textAnchor="middle" fontSize={11} fill="var(--muted)">
              {x.toFixed(1)}
            </text>
          ))}
          <text x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle" fontSize={11} fill="var(--muted)">
            1000 / T (K⁻¹)
          </text>
          <text x={14} y={(PAD.t + H - PAD.b) / 2} textAnchor="middle" fontSize={11} fill="var(--muted)" transform={`rotate(-90 14 ${(PAD.t + H - PAD.b) / 2})`}>
            {h.arrAxisY}
          </text>
          {/* temperatures on top */}
          {tempTicks.map((c) => {
            const x = 1000 / (c + 273.15);
            return (
              <g key={c}>
                <line x1={px(x)} x2={px(x)} y1={PAD.t - 6} y2={PAD.t} stroke="var(--rule-strong)" />
                <text x={px(x)} y={PAD.t - 11} textAnchor="middle" fontSize={11} fill="var(--muted)">
                  {c} °C
                </text>
              </g>
            );
          })}
          <line x1={px(1000 / 298.15)} x2={px(1000 / 298.15)} y1={PAD.t} y2={H - PAD.b} stroke="var(--charge-strong)" strokeWidth={1.5} />

          {/* the class limits */}
          {[0.25, 0.3, 0.4].map((e) => (
            <g key={e}>
              <path d={line(e)} stroke="var(--rule-strong)" strokeWidth={1} fill="none" />
              <text x={px(endX(e)) + 6} y={py(yAt(e, endX(e))) + 4} fontSize={10.5} fill="var(--muted)">
                {e.toFixed(2)} eV
              </text>
            </g>
          ))}

          {/* the activation energy chosen */}
          <path d={line(ea)} stroke="var(--series-1)" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          <circle cx={px(endX(ea))} cy={py(yAt(ea, endX(ea)))} r={5} fill="var(--series-1)" stroke="var(--surface)" strokeWidth={2} />
          <circle cx={px(X0)} cy={py(0)} r={4} fill="var(--ink)" />

          {hoverX !== null && (
            <g pointerEvents="none">
              <line x1={px(hoverX)} x2={px(hoverX)} y1={PAD.t} y2={H - PAD.b} stroke="var(--ink)" strokeOpacity={0.25} />
              <circle cx={px(hoverX)} cy={py(hy)} r={5} fill="var(--series-1)" stroke="var(--surface)" strokeWidth={2} />
              <g transform={`translate(${Math.min(px(hoverX) + 10, W - PAD.r - 128)}, ${Math.max(PAD.t + 4, py(hy) - 44)})`}>
                <rect width={128} height={38} rx={8} fill="var(--surface)" stroke="var(--rule)" />
                <text x={10} y={16} fontSize={11} fill="var(--ink)" fontWeight={500}>
                  {(1000 / hoverX - 273.15).toFixed(0)} °C
                </text>
                <text x={10} y={30} fontSize={10.5} fill="var(--muted)">
                  log₁₀ σT {hy >= 0 ? "+" : "−"}
                  {Math.abs(hy).toFixed(2)} {h.arrVsPivot}
                </text>
              </g>
            </g>
          )}
        </svg>
        </div>
        <figcaption className="mt-4 border-t border-rule pt-4 text-sm leading-relaxed text-muted">
          <span className="font-medium text-ink">{t.common.figure}.</span> {h.arrCaption}
        </figcaption>
      </figure>
    </div>
  );
}
