import Link from "@/components/i18n";
import { ArrowUpRight, ClipboardCheck, FileClock, Gauge, MonitorCheck, Quote, Scale } from "lucide-react";
import { ButtonLink, Callout, Container, Eyebrow, Figure } from "@/components/ui";
import { PipelineDiagram, ProvenanceCard, WorkedExampleTable } from "@/components/figures";
import { EaScale } from "@/components/charts";
import { ExampleKitDownload } from "@/components/ExampleKit";
import { Hero } from "@/components/home/Hero";
import { InstitutionStrip } from "@/components/home/Institution";
import { Domains } from "@/components/home/Domains";
import { Arrhenius } from "@/components/home/Arrhenius";
import { CopyPill } from "@/components/home/CopyPill";
import { Portrait } from "@/components/Portrait";
import { Emblem } from "@/components/Emblem";
import { Icon3D } from "@/components/Icon3D";
import { count, docsMenu, facts, installCommand, site } from "@/lib/site";
import { papers, records } from "@/lib/demo";
import { team } from "@/lib/team";
import { getDict } from "@/lib/i18n";
import { fmt } from "@/lib/i18n/en";
import { isLocale } from "@/lib/i18n/config";

const checkLinks = ["/validation", "/docs/evaluation-protocol", "/reviewers#reproduce", "/method#sources", "/reviewers#tests", "/cite"];
// accuracy, protocol fixed in advance, recorded runs, legal sources, platforms, citation
const checkIcons = [Gauge, ClipboardCheck, FileClock, Scale, MonitorCheck, Quote];

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : "en");
  const h = t.home;
  const tests = count(facts.tests, lang);
  const eas = records.filter((r) => r.property === "Ea");

  return (
    <>
      <Hero t={t} lang={lang} />
      <InstitutionStrip t={t} />

      {/* The problem, and one real record ------------------------------------------------------- */}
      <Container className="py-24 sm:py-32">
        <div className="grid gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <Eyebrow>{h.whyEyebrow}</Eyebrow>
            <p className="font-display mt-6 text-[1.85rem] font-normal leading-[1.22] text-ink sm:text-[2.5rem]">
              {h.whyA} <span className="text-muted">{h.whyMuted}</span> <span className="accent-italic text-[1.1em]">{h.whyAccent}</span>{" "}
              {h.whyB}
            </p>
            <div data-reveal className="mt-14 rounded-[24px] bg-surface px-6 py-4 shadow-[var(--shadow)]">
              <p className="flex items-center justify-between border-b border-rule pb-3 pt-1 text-xs uppercase tracking-[0.08em] text-muted">
                <span>{h.specTitle}</span>
                <span dir="ltr">v{site.version}</span>
              </p>
              <dl>
              {h.spec.map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3 border-b border-dashed border-rule py-3 text-[0.95rem] last:border-0">
                  <dt className="min-w-0 text-ink-2">{k}</dt>
                  <span className="min-w-4 flex-1 border-b border-dotted border-rule-strong" aria-hidden="true" />
                  <dd className="min-w-0 text-end font-medium text-ink">{fmt(v, { tests })}</dd>
                </div>
              ))}
              </dl>
            </div>
          </div>
          <div data-reveal className="lg:pt-16 [perspective:1400px]">
            <div className="transition-transform duration-700 [transform:rotateY(-7deg)_rotateX(3deg)] hover:[transform:none] rtl:[transform:rotateY(7deg)_rotateX(3deg)]">
              <ProvenanceCard />
            </div>
          </div>
        </div>
      </Container>

      <Domains />

      {/* The physics behind the number ---------------------------------------------------------- */}
      <Container className="pt-24 sm:pt-32">
        <div data-reveal className="max-w-3xl">
          <Eyebrow>{h.scienceEyebrow}</Eyebrow>
          <h2 className="font-display mt-5 text-[2.2rem] font-normal leading-[1.05] text-ink sm:text-[3.1rem]">
            {h.scienceTitle} <span className="accent-italic">{h.scienceAccent}</span>
          </h2>
        </div>
        <div className="mt-12">
          <Arrhenius />
        </div>
      </Container>

      {/* How it works ---------------------------------------------------------------------------- */}
      <Container className="py-24 sm:py-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <div data-reveal>
            <Eyebrow>{h.howEyebrow}</Eyebrow>
            <h2 className="font-display mt-5 text-[2.2rem] font-normal leading-[1.05] text-ink sm:text-[3.1rem]">
              {h.howTitle} <span className="accent-italic">{h.howAccent}</span>
            </h2>
          </div>
          <p data-reveal className="text-[1.05rem] leading-relaxed text-ink-2 lg:pb-2">{h.howLead}</p>
        </div>
        <Figure className="mt-12" number="1" caption={h.howCaption} label={t.common.figure}>
          <PipelineDiagram />
        </Figure>
        <Link href="/method" className="mt-6 inline-flex items-center gap-1.5 text-[0.98rem] font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink">
          {h.howLink} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
        </Link>
      </Container>

      {/* Worked example ---------------------------------------------------------------------------- */}
      <section id="example" className="scroll-mt-24 border-t border-rule bg-surface-2/60 py-24 sm:py-32">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
            <div data-reveal>
              <Eyebrow>{h.exampleEyebrow}</Eyebrow>
              <h2 className="font-display mt-5 text-[2.2rem] font-normal leading-[1.05] text-ink sm:text-[3.1rem]">
                {h.exampleTitle} <span className="accent-italic">{h.exampleAccent}</span>
              </h2>
            </div>
            <p data-reveal className="text-[1.05rem] leading-relaxed text-ink-2 lg:pb-2">{h.exampleLead}</p>
          </div>

          <Figure className="mt-12" number="2" caption={h.exampleCaption} label={t.common.figure}>
            <EaScale
              points={eas.map((r) => ({
                material: r.material,
                ea: r.value,
                source: `${papers[r.paper].journal.split(" ").slice(0, 2).join(" ")} (${papers[r.paper].year}), ${r.source.split(" ·")[0]}, p. ${r.page}`,
                flagged: r.needsCheck !== "no" ? r.needsCheck.replace(/^yes: /, "") : undefined,
              }))}
            />
          </Figure>
          <div data-reveal className="mt-8">
            <WorkedExampleTable />
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Callout tone="good" title={h.goodTitle}>
              {h.goodBody}
            </Callout>
            <Callout tone="warn" title={h.warnTitle}>
              {h.warnBody}
            </Callout>
          </div>
          <div className="mt-8">
            <ExampleKitDownload />
          </div>
        </Container>
      </section>

      {/* Built to be checked ------------------------------------------------------------------------ */}
      <Container className="py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.35fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Eyebrow>{h.checksEyebrow}</Eyebrow>
            <h2 className="font-display mt-5 text-[2.2rem] font-normal leading-[1.05] text-ink sm:text-[3.1rem]">
              {h.checksTitle} <span className="accent-italic">{h.checksAccent}</span>
              {h.checksTitleEnd}
            </h2>
            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink-2">{h.checksLead}</p>
            <div className="mt-8">
              <ButtonLink href="/reviewers">{h.checksButton}</ButtonLink>
            </div>
          </div>
          <ol className="border-t border-rule">
            {h.checks.map(([title, body], i) => (
              <li key={title} data-reveal style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties} className="border-b border-rule">
                <Link href={checkLinks[i]} className="group grid grid-cols-[44px_1fr_auto] gap-5 py-7">
                  <Icon3D glyph={checkIcons[i]} tone="ink" surface="paper" />
                  <span>
                    <span className="block text-[1.25rem] font-medium tracking-tight text-ink">{title}</span>
                    <span className="mt-2 block text-[0.96rem] leading-relaxed text-ink-2">{fmt(body, { tests })}</span>
                  </span>
                  <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Container>

      {/* Install ------------------------------------------------------------------------------------ */}
      <section className="px-3 sm:px-5">
        <div className="night-panel night-panel-grain relative overflow-hidden rounded-[32px] px-6 py-20 text-center text-white sm:px-12 sm:py-28">
          <p className="mx-auto flex w-fit items-center gap-2.5 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-charge" aria-hidden="true" />
            {h.installEyebrow}
          </p>
          <h2 className="font-display mx-auto mt-5 max-w-3xl text-[2.4rem] font-normal leading-[1.04] sm:text-[3.8rem]">
            {h.installTitle} <span className="accent-italic">{h.installAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[1.05rem] leading-relaxed text-white/70">{h.installLead}</p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <CopyPill text={installCommand} />
            <Link href="/get-started" className="text-sm text-white/70 underline decoration-white/30 underline-offset-4 hover:text-white">
              {h.installGuide}
            </Link>
            <p className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {docsMenu.map((d, i) => ({ href: d.href, label: t.nav.menu[i][0] })).filter((d) => d.href === "/explore" || d.href === "/laboratories").map((d) => (
                <Link key={d.href} href={d.href} className="text-sm text-white/70 underline decoration-white/30 underline-offset-4 hover:text-white">
                  {d.label}
                </Link>
              ))}
            </p>
          </div>
        </div>
      </section>

      {/* People ------------------------------------------------------------------------------------- */}
      <Container className="pt-24 sm:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-center">
          <div>
            <Eyebrow>{h.peopleEyebrow}</Eyebrow>
            <h2 className="font-display mt-5 text-[2.2rem] font-normal leading-[1.05] text-ink sm:text-[3.1rem]">
              {h.peopleTitle} <span className="accent-italic">{h.peopleAccent}</span>
            </h2>
            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink-2">{h.peopleLead}</p>
            <p className="mt-8 text-xs uppercase tracking-[0.08em] text-muted">{h.peopleInstitutions}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
              {(["usms", "fpk", "ls2me", "um6p", "limset"] as const).map((o) => (
                <Emblem key={o} id={o} size="md" link />
              ))}
            </div>
            <div className="mt-8">
              <ButtonLink href="/about" variant="secondary">
                {h.peopleButton}
              </ButtonLink>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:gap-5">
            {team.map((p, i) => (
              <li key={p.id} data-reveal style={{ "--reveal-delay": `${i * 110}ms` } as React.CSSProperties}>
                <Link href={`/about#${p.id}`} className="group block">
                  <Portrait id={p.id} name={p.name} className="transition duration-500 group-hover:-translate-y-1" />
                  <p className="mt-3 text-[0.95rem] font-medium leading-tight text-ink sm:text-base">
                    {p.honorific ? `${p.honorific} ` : ""}
                    {p.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted sm:text-sm">{t.about.people[p.id as keyof typeof t.about.people].role}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </>
  );
}
