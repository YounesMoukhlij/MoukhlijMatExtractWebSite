import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow, PageHeader } from "@/components/ui";
import { Portrait } from "@/components/Portrait";
import { ContactLinks } from "@/components/ContactLinks";
import { Emblem } from "@/components/Emblem";
import { team } from "@/lib/team";
import { site } from "@/lib/site";
import { getDict } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : "en");
  return pageMetadata(lang, "/about", { title: t.about.metaTitle, description: t.about.metaDescription });
}

const placeLogos: ("usms" | "fpk" | "ls2me" | "um6p" | "limset")[][] = [["fpk", "usms"], ["ls2me"], ["limset", "um6p"]];

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : "en");
  const a = t.about;
  const people = team.map((p) => ({ ...p, tr: a.people[p.id as keyof typeof a.people] }));
  const linkLabel = (label: string) =>
    label === "ORCID" ? a.links.orcid : label === "E-mail" ? a.links.email : label === "Source code" ? a.links.source : label === "Publications (OpenAlex)" ? a.links.openalex : label;

  return (
    <>
      <PageHeader
        eyebrow={a.eyebrow}
        title={
          <>
            {a.title} <span className="accent-italic">MME</span>
          </>
        }
        lead={a.lead}
      >
        <ul className="mt-10 flex flex-wrap gap-2">
          {people.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`} className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/90 hover:bg-white/15">
                {p.honorific ? `${p.honorific} ` : ""}
                {p.name}
                <span className="text-white/60">· {p.tr.role}</span>
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <Container className="pt-20 sm:pt-28">
        <div className="space-y-28 sm:space-y-36">
          {people.map((p, i) => (
            <article key={p.id} id={p.id} className="scroll-mt-28 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              <div data-reveal className={`lg:col-span-5 ${i % 2 ? "lg:order-2" : ""}`}>
                <div className="mx-auto max-w-[22rem] sm:max-w-sm lg:sticky lg:top-28 lg:max-w-none">
                  <Portrait id={p.id} name={p.name} />
                  {p.id === "moukhlij" && (
                    <>
                      <ContactLinks className="mt-5 justify-center" />
                      <p className="mt-3 text-center text-sm text-ink-2">
                        {a.links.email}: <span dir="ltr" className="select-all font-medium text-ink">{site.author.email}</span>
                      </p>
                    </>
                  )}
                  {p.metrics && (
                    <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                      {[
                        [a.publications, p.metrics.works],
                        [a.citations, p.metrics.citations.toLocaleString(lang)],
                        [a.hIndex, p.metrics.hIndex],
                      ].map(([k, v]) => (
                        <div key={String(k)} className="rounded-2xl bg-surface px-2 py-3 shadow-[var(--shadow)]">
                          <dd className="text-xl font-medium tracking-tight text-ink tabular-nums">{v}</dd>
                          <dt className="mt-0.5 text-[0.7rem] text-muted">{k}</dt>
                        </div>
                      ))}
                    </dl>
                  )}
                  {p.metrics && <p className="mt-2 text-center text-[0.7rem] text-muted">{a.asIndexed}</p>}
                </div>
              </div>

              <div data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties} className={`lg:col-span-7 ${i % 2 ? "lg:order-1" : ""}`}>
                <Eyebrow>{p.tr.role}</Eyebrow>
                <h2 className="font-display mt-4 text-[2.4rem] font-normal leading-[1.02] text-ink sm:text-[3.4rem]">
                  {p.honorific && <span className="accent-italic text-ink-2">{p.honorific} </span>}
                  {p.name}
                </h2>
                <p className="mt-3 text-[1.02rem] text-ink-2">{p.tr.position}</p>
                <ul className="mt-4 space-y-1 text-sm text-muted">
                  {p.tr.affiliations.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {p.orgs.map((o) => (
                    <Emblem key={o} id={o} size="md" link />
                  ))}
                </div>

                <p className="mt-8 text-[1.3rem] leading-[1.5] tracking-[-0.01em] text-ink">{p.tr.summary}</p>
                <div className="mt-6 space-y-4 text-[1rem] leading-relaxed text-ink-2">
                  {p.tr.paragraphs.map((x) => (
                    <p key={x.slice(0, 24)}>{x}</p>
                  ))}
                </div>

                <ul className="mt-7 flex flex-wrap gap-2">
                  {p.tr.interests.map((x) => (
                    <li key={x} className="rounded-full bg-ink/[0.05] px-3.5 py-1.5 text-sm text-ink-2">{x}</li>
                  ))}
                </ul>

                {p.career && (
                  <div className="mt-10">
                    <h3 className="text-sm font-medium text-ink">{a.career}</h3>
                    <ol className="mt-4 border-s border-rule">
                      {p.career.map((c, k) => (
                        <li key={c.years} className="relative pb-4 ps-6 last:pb-0">
                          <span className="absolute -start-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-charge-strong ring-4 ring-paper" aria-hidden="true" />
                          <p dir="ltr" className="text-start text-xs font-medium tabular-nums text-muted rtl:text-end">{c.years.replace("today", a.today)}</p>
                          <p className="mt-0.5 text-[0.95rem] text-ink-2">{p.tr.career[k] ?? c.what}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {p.publications && (
                  <div className="mt-10">
                    <h3 className="text-sm font-medium text-ink">{a.selected}</h3>
                    <ul lang="en" dir="ltr" className="mt-4 divide-y divide-rule overflow-hidden rounded-[22px] bg-surface text-start shadow-[var(--shadow)]">
                      {p.publications.map((pub) => (
                        <li key={pub.doi}>
                          <a href={`https://doi.org/${pub.doi}`} className="group flex items-start justify-between gap-4 px-5 py-4 hover:bg-surface-2">
                            <span>
                              <span className="block text-[0.95rem] leading-snug text-ink">{pub.title}</span>
                              <span className="mt-1 block text-xs text-muted">
                                <i>{pub.venue}</i> · {pub.year}
                                {pub.note ? ` · ${pub.note}` : ""}
                              </span>
                            </span>
                            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition group-hover:text-ink" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-8 flex flex-wrap gap-2">
                  {p.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-sm text-ink transition hover:border-ink/40"
                    >
                      {linkLabel(l.label)} <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                    </a>
                  ))}
                </div>
                <p className="mt-5 text-xs text-muted">
                  {a.sources}: <span dir="ltr">{p.sources.join(" · ")}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>

      <Container className="pt-28">
        <div id="institutions" className="scroll-mt-28" />
        <Eyebrow>{a.placesEyebrow}</Eyebrow>
        <h2 className="font-display mt-4 max-w-2xl text-[2rem] font-normal leading-[1.08] text-ink sm:text-[2.9rem]">
          {a.placesTitle} <span className="accent-italic">{a.placesAccent}</span>
        </h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {a.places.map(([name, sub, body], i) => (
            <div key={name} data-reveal className="rounded-[26px] bg-surface p-7 shadow-[var(--shadow)]">
              <div className="mb-6 flex min-h-14 flex-wrap items-center gap-x-5 gap-y-3">
                {placeLogos[i].map((l) => (
                  <Emblem key={l} id={l} size="md" link />
                ))}
              </div>
              <p className="text-lg font-medium tracking-tight text-ink">{name}</p>
              <p className="mt-1 text-sm text-muted">{sub}</p>
              <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-2">{body}</p>
            </div>
          ))}
        </div>

        <div id="contact" className="night-panel night-panel-grain relative mt-20 scroll-mt-28 overflow-hidden rounded-[32px] px-7 py-14 text-white sm:px-14">
          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <h2 className="font-display text-[2rem] font-normal leading-[1.08] sm:text-[2.6rem]">
                {a.contactTitle} <span className="accent-italic">{a.contactAccent}</span>
              </h2>
              <p className="mt-4 max-w-xl text-white/70">{a.contactBody}</p>
            </div>
            <ContactLinks onNight className="lg:justify-end" />
          </div>
        </div>
      </Container>
    </>
  );
}
