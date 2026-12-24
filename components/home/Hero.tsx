import Link from "@/components/i18n";
import { Check, FileSearch, Gauge, Scale, ShieldCheck } from "lucide-react";
import { HeroScene } from "@/components/three";
import { AppleMark, Icon3D, LinuxMark, WindowsMark, type Glyph, type Tone } from "@/components/Icon3D";
import { count, facts, site } from "@/lib/site";
import { fmt, type Dict } from "@/lib/i18n/en";

const icons = [ShieldCheck, FileSearch, Gauge, Scale];
// where the test suite runs on every push (the CI matrix): three operating systems
const platforms: { name: string; python: string; glyph: Glyph; tone: Tone }[] = [
  { name: "Windows", python: "Python 3.13", glyph: WindowsMark, tone: "windows" },
  { name: "Linux", python: "Python 3.11–3.13", glyph: LinuxMark, tone: "linux" },
  { name: "macOS", python: "Python 3.13", glyph: AppleMark, tone: "apple" },
];

export function Hero({ t, lang }: { t: Dict; lang: string }) {
  const h = t.home;
  return (
    <section className="px-3 pt-3 sm:px-5 sm:pt-5">
      <div className="night-panel night-panel-grain relative overflow-hidden rounded-[32px] text-white lg:h-[max(720px,calc(100svh-40px))]">
        <HeroScene />
        {/* keeps the text legible where it crosses the scene (mirrored for right-to-left languages) */}
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(10_16_36/0.78)_0%,rgb(10_16_36/0.35)_45%,transparent_70%)] max-lg:bg-[linear-gradient(0deg,rgb(10_16_36/0.92)_30%,rgb(10_16_36/0.2)_70%,transparent_100%)] lg:rtl:bg-[linear-gradient(270deg,rgb(10_16_36/0.78)_0%,rgb(10_16_36/0.35)_45%,transparent_70%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-full max-w-[1360px] flex-col px-6 pb-48 pt-[440px] sm:px-12 sm:pb-40 sm:pt-[460px] lg:justify-center lg:pb-16 lg:pt-16">
          <p className="rise flex items-center gap-2.5 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-white/85 sm:text-[0.8rem]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-charge" aria-hidden="true" />
            <span>
              {site.institution.labShort}
              <span className="text-white/60"> · </span>
              {t.inst.faculty}
              <span className="text-white/60"> · </span>
              {site.institution.universityShort}
            </span>
          </p>
          <h1 className="rise rise-1 font-display mt-6 max-w-[16ch] text-[clamp(2.5rem,5.2vw,4.7rem)] font-normal leading-[1.04]">
            {h.heroTitle} <span className="accent-italic text-[1.08em] leading-none">{h.heroAccent}</span>
          </h1>
          <p className="rise rise-2 mt-7 max-w-[34rem] text-[1.06rem] leading-relaxed text-white/75 sm:text-[1.12rem]">{h.heroLead}</p>
          <div className="rise rise-3 mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/get-started"
              className="inline-flex h-[54px] items-center rounded-full bg-charge px-8 text-[1.02rem] font-medium text-charge-ink transition hover:bg-charge-strong"
            >
              {t.nav.getStarted}
            </Link>
            <Link href="/method" className="text-[0.98rem] text-white/80 underline decoration-white/30 underline-offset-4 hover:text-white">
              {h.heroSecondary}
            </Link>
          </div>
        </div>

        {/* in place of a rating: what the software is tested on, which is a fact */}
        <div className="rise rise-4 absolute bottom-[132px] end-[4.5%] hidden lg:block">
          <p className="flex items-center gap-2 text-[1.02rem] font-medium">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#22c55e]">
              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
            </span>
            {h.ciTitle}
          </p>
          <ul className="mt-3 flex gap-3" aria-label={h.ciTitle}>
            {platforms.map((p) => (
              <li key={p.name} title={`${p.name} · ${p.python}`} className="flex min-w-[60px] flex-col items-center">
                <span className="relative">
                  <Icon3D glyph={p.glyph} tone={p.tone} filled size="lg" />
                  <span className="absolute -end-1.5 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#22c55e] ring-2 ring-[#13224a]">
                    <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-1.5 text-[0.75rem] font-medium text-white/85">{p.name}</span>
                <span dir="ltr" className="whitespace-nowrap text-[0.62rem] leading-tight text-white/60">{p.python}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-[0.95rem] text-white/85">
            {fmt(h.ciPlatforms, { n: platforms.length })} ·{" "}
            <Link href="/reviewers#tests" className="underline underline-offset-4 hover:text-white">
              {fmt(h.ciTests, { n: count(facts.tests, lang) })}
            </Link>
          </p>
        </div>

        <ul className="glass absolute inset-x-3 bottom-3 grid grid-cols-2 gap-x-3 gap-y-3 rounded-[22px] px-5 py-4 sm:inset-x-8 sm:bottom-7 sm:flex sm:items-center sm:justify-between sm:rounded-full sm:px-8 sm:py-[18px]">
          {h.badges.map((label, i) => {
            const Icon = icons[i];
            return (
              <li key={label} className="flex items-center gap-2.5 text-[0.82rem] text-white/90 sm:text-[0.95rem]">
                <Icon3D glyph={Icon} size="sm" />
                {label}
              </li>
            );
          })}
        </ul>
        <span className="sr-only">
          {t.footer.version} {site.version}
        </span>
      </div>
    </section>
  );
}
