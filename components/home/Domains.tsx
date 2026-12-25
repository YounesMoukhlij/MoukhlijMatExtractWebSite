"use client";

import { useState } from "react";
import { ExplodedScene } from "@/components/three";
import type { LayerKey } from "@/components/three/Cell";
import { useI18n } from "@/components/i18n";

const domainMeta: { layer: LayerKey; file: string }[] = [
  { layer: "anode", file: "configs/anode/ · 12 jobs" },
  { layer: "electrolyte", file: "configs/electrolyte/ · 22 jobs" },
  { layer: "cathode", file: "configs/cathode/ · 13 jobs" },
];

/** The three domains of MME beside the cell pulled apart into its layers: pointing at one lights its layer. */
export function Domains() {
  const { t } = useI18n();
  const h = t.home;
  const [active, setActive] = useState<LayerKey | null>(null);
  const domains = domainMeta.map((m, i) => ({ ...m, title: h.domains[i][0], body: h.domains[i][1], classes: h.domains[i][2] }));
  const labels = Object.fromEntries(
    Object.entries(h.layers).map(([k, [title, note]]) => [k, { title, note }]),
  ) as Partial<Record<LayerKey, { title: string; note: string }>>;
  return (
    <section className="px-3 sm:px-5">
      <div className="night-panel night-panel-grain relative overflow-hidden rounded-[32px] text-white">
        <div className="relative mx-auto grid max-w-[1360px] gap-6 px-6 py-16 sm:px-12 sm:py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          <div>
            <p className="flex items-center gap-2.5 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-white/75">
              <span className="h-1.5 w-1.5 rounded-full bg-charge" aria-hidden="true" />
              {h.domainsEyebrow}
            </p>
            <h2 className="font-display mt-5 text-[2.3rem] font-normal leading-[1.04] sm:text-[3.3rem]">
              {h.domainsTitle} <span className="accent-italic">{h.domainsAccent}</span>
            </h2>
            <p className="mt-5 max-w-lg text-[1.04rem] leading-relaxed text-white/70">{h.domainsLead}</p>
            <ul className="mt-10 space-y-2">
              {domains.map((d) => (
                <li key={d.layer}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(d.layer)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(d.layer)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive((a) => (a === d.layer ? null : d.layer))}
                    aria-pressed={active === d.layer}
                    className={`w-full rounded-[22px] px-6 py-5 text-start transition ${
                      active === d.layer ? "bg-white text-night" : "bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-xl font-medium tracking-tight">{d.title}</span>
                      <span dir="ltr" className={`font-mono text-xs ${active === d.layer ? "text-night/75" : "text-white/60"}`}>{d.file}</span>
                    </span>
                    <span className={`mt-2 block text-[0.93rem] leading-relaxed ${active === d.layer ? "text-night/70" : "text-white/65"}`}>
                      {d.body}
                    </span>
                    <span className={`mt-3 block text-xs ${active === d.layer ? "text-night/75" : "text-white/60"}`}>{d.classes}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-lg text-xs leading-relaxed text-white/60">{h.domainsNote}</p>
          </div>
          <div className="relative min-h-[400px] sm:min-h-[600px]" aria-hidden="true">
            <ExplodedScene highlight={active} labels={labels} />
          </div>
        </div>
      </div>
    </section>
  );
}
