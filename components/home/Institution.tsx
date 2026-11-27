import Link from "@/components/i18n";
import { Emblem } from "@/components/Emblem";
import { affiliations } from "@/lib/affiliations";
import { site } from "@/lib/site";
import type { Dict } from "@/lib/i18n/en";

/** Directly under the hero: where MME is made — university, faculty, laboratory — with their logos. */
export function InstitutionStrip({ t }: { t: Dict }) {
  const i = site.institution;
  const cards = [
    { id: "usms" as const, kind: t.home.stripUniversity, title: t.inst.university, short: i.universityShort, sub: t.inst.universityLocal },
    { id: "fpk" as const, kind: t.home.stripFaculty, title: t.inst.faculty, short: i.facultyShort, sub: t.inst.place },
    { id: "ls2me" as const, kind: t.home.stripLab, title: t.inst.lab, short: i.labShort, sub: t.home.stripLabSub },
  ];
  return (
    <section aria-label="Affiliation" className="px-3 pt-3 sm:px-5">
      <div data-reveal className="grid gap-px overflow-hidden rounded-[28px] bg-rule md:grid-cols-3">
        {cards.map((c) => {
          const href = affiliations[c.id].href;
          const body = (
            <>
              <div className="flex h-14 items-center">
                <Emblem id={c.id} size="lg" />
              </div>
              <p className="mt-5 text-xs uppercase tracking-[0.08em] text-muted">{c.kind}</p>
              <p className="mt-1 text-[1.05rem] font-medium leading-snug tracking-tight text-ink">
                {c.title} <span className="text-muted">({c.short})</span>
              </p>
              <p className="mt-0.5 text-sm text-muted">{c.sub}</p>
            </>
          );
          return href ? (
            <a key={c.id} href={href} className="group block bg-surface px-7 py-7 transition hover:bg-surface-2" title={`${c.title} — official website`}>
              {body}
            </a>
          ) : (
            <Link key={c.id} href="/about" className="group block bg-surface px-7 py-7 transition hover:bg-surface-2">
              {body}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
