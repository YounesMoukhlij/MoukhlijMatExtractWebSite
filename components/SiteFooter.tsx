import Link from "@/components/i18n";
import { Wordmark } from "./Logo";
import { ContactLinks } from "./ContactLinks";
import { Emblem } from "./Emblem";
import { docsMenu, installCommand, site } from "@/lib/site";
import type { Dict } from "@/lib/i18n/en";

export function SiteFooter({ t }: { t: Dict }) {
  const f = t.footer;
  const fromMenu = (href: string) => ({ href, label: t.nav.menu[docsMenu.findIndex((d) => d.href === href)][0] });
  const columns = [
    {
      title: f.project,
      links: [
        { href: "/about", label: t.nav.about },
        { href: "/method", label: t.nav.method },
        { href: "/validation", label: t.nav.validation },
        { href: "/changelog", label: f.changelog },
      ],
    },
    {
      title: f.use,
      links: [
        { href: "/get-started", label: t.nav.getStarted },
        fromMenu("/explore"),
        { href: "/docs/manual", label: f.manual },
        { href: "/docs/commands", label: f.commands },
        { href: "/docs/data-dictionary", label: f.dictionary },
      ],
    },
    {
      title: f.evidence,
      links: [
        { href: "/reviewers", label: t.nav.reviewers },
        fromMenu("/laboratories"),
        { href: "/docs/limitations", label: f.limitations },
        { href: "/docs/evaluation-protocol", label: f.protocol },
        { href: "/cite", label: f.cite },
      ],
    },
    {
      title: f.elsewhere,
      links: [
        ...(site.pypiPublished ? [{ href: site.pypi, label: f.pypi }] : []),
        { href: site.repo, label: f.source },
        { href: `https://orcid.org/${site.author.orcid}`, label: "ORCID" },
      ],
    },
  ];

  return (
    <footer className="px-3 pb-3 pt-24 sm:px-5 sm:pb-5">
      <div className="night-panel night-panel-grain relative overflow-hidden rounded-[32px] text-white">
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pb-10 pt-16 sm:px-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <span dir="ltr" className="inline-block">
              <Wordmark onNight />
            </span>
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/65">{f.tagline}</p>
            <address className="mt-6 not-italic">
              <p className="text-xs uppercase tracking-[0.08em] text-white/60">{f.developedAt}</p>
              <p className="mt-2 text-[0.98rem] leading-snug text-white">
                {t.inst.lab} ({site.institution.labShort})
              </p>
              <p className="text-[0.98rem] leading-snug text-white">
                {t.inst.faculty} ({site.institution.facultyShort})
              </p>
              <p className="text-[0.98rem] leading-snug text-white">
                {t.inst.university} ({site.institution.universityShort})
              </p>
              <p className="mt-1 text-sm text-white/60">{t.inst.place}</p>
            </address>
            <div className="mt-5 inline-flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-white px-4 py-3">
              {(["usms", "fpk", "ls2me"] as const).map((o) => (
                <Emblem key={o} id={o} size="md" link />
              ))}
            </div>
            <p className="mt-7 text-xs uppercase tracking-[0.08em] text-white/60">
              {f.contact} · <span dir="ltr" className="normal-case tracking-normal">{site.author.name}</span>
            </p>
            <ContactLinks onNight className="mt-3" />
            <div dir="ltr" className="mt-7 flex w-fit items-center gap-3 rounded-full bg-white/10 py-2 pe-2 ps-4 font-mono text-[0.85rem] text-white/90 ring-1 ring-white/15">
              {site.pypiPublished ? installCommand : `MME ${site.version}`}
              <Link href="/get-started" className="rounded-full bg-charge px-3 py-1 font-sans text-xs font-medium text-charge-ink">
                {f.guide}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-sm text-white/60">{col.title}</h2>
                <ul className="mt-4 space-y-2.5 text-[0.93rem]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      {/^(https?:|mailto:)/.test(l.href) ? (
                        <a href={l.href} className="text-white/85 hover:text-white">{l.label}</a>
                      ) : (
                        <Link href={l.href} className="text-white/85 hover:text-white">{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p
          aria-hidden="true"
          dir="ltr"
          className="keep-italic relative select-none whitespace-nowrap px-4 text-center text-[17vw] font-medium leading-[0.8] tracking-[-0.06em] text-white/[0.06] sm:text-[15vw] lg:text-[12.5rem]"
        >
          solid<span className="accent-italic">state</span>
        </p>
        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-white/60 sm:flex-row sm:justify-between sm:px-10">
            <p>
              © 2026 {site.author.name} · {site.institution.labShort}, {site.institution.facultyShort}, {site.institution.universityShort}. {f.license}
            </p>
            <p>
              {f.version} {site.version} · {f.dataNote}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
