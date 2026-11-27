import Link from "@/components/i18n";
import { ArrowUpRight } from "lucide-react";
import { formulaParts } from "@/lib/demo";
import { CrystalScene } from "./three";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** The small label above a headline: a charge-yellow dot, then uppercase text. */
export function Eyebrow({ children, className = "", tone = "dark" }: { children: React.ReactNode; className?: string; tone?: "dark" | "light" }) {
  return (
    <p className={`flex items-center gap-2.5 text-[0.78rem] font-medium uppercase tracking-[0.08em] ${tone === "light" ? "text-white/80" : "text-muted"} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-charge-strong" aria-hidden="true" />
      {children}
    </p>
  );
}

/** The top of every inner page: a night panel, inset and rounded, like the home hero but shorter. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="px-3 pt-3 sm:px-5 sm:pt-5">
      <div className="night-panel night-panel-grain relative overflow-hidden rounded-[32px] text-white">
        {/* the LLTO crystal, fading out behind the text */}
        <div
          className="pointer-events-none absolute inset-y-0 end-0 hidden w-[50%] opacity-80 md:block [mask-image:linear-gradient(90deg,transparent_0%,#000_45%)] rtl:[mask-image:linear-gradient(270deg,transparent_0%,#000_45%)]"
          aria-hidden="true"
        >
          <CrystalScene />
        </div>
        <Container className="relative pb-16 pt-36 sm:pb-20 sm:pt-44">
          <Eyebrow tone="light" className="rise">{eyebrow}</Eyebrow>
          <h1 className="rise rise-1 font-display mt-5 max-w-3xl text-[2.6rem] font-normal leading-[1.02] sm:text-[4rem]">
            {title}
          </h1>
          {lead && <p className="rise rise-2 mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-white/72">{lead}</p>}
          {children && <div className="rise rise-3">{children}</div>}
        </Container>
      </div>
    </div>
  );
}

/** A section: a headline, an optional lead, then the content. */
export function Section({
  id,
  title,
  lead,
  children,
  className = "",
  kicker,
}: {
  id?: string;
  number?: string;
  kicker?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${className}`}>
      <Container>
        <div data-reveal className="max-w-3xl">
          {kicker && <Eyebrow className="mb-5">{kicker}</Eyebrow>}
          <h2 className="font-display text-[2rem] font-normal leading-[1.08] text-ink sm:text-[2.9rem]">{title}</h2>
          {lead && <p className="mt-5 text-[1.06rem] leading-relaxed text-ink-2">{lead}</p>}
        </div>
        {children && <div data-reveal className="mt-12">{children}</div>}
      </Container>
    </section>
  );
}

export function Figure({
  number,
  caption,
  children,
  className = "",
  label = "Figure",
}: {
  number: string;
  caption: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <figure data-reveal className={`rounded-[28px] bg-surface p-5 shadow-[var(--shadow)] sm:p-8 ${className}`}>
      {children}
      <figcaption className="mt-6 border-t border-rule pt-4 text-sm leading-relaxed text-muted">
        <span className="font-medium text-ink">
          {label} {number}.
        </span>{" "}
        {caption}
      </figcaption>
    </figure>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div data-reveal className={`rounded-[24px] bg-surface p-6 shadow-[var(--shadow)] sm:p-7 ${className}`}>{children}</div>;
}

export function Callout({
  tone = "note",
  title,
  children,
}: {
  tone?: "note" | "warn" | "good";
  title: string;
  children: React.ReactNode;
}) {
  const tones = {
    note: "bg-accent-soft",
    warn: "bg-warn-soft",
    good: "bg-good-soft",
  } as const;
  const ink = { note: "text-accent", warn: "text-warn", good: "text-good" } as const;
  return (
    <div data-reveal className={`rounded-[22px] px-6 py-5 ${tones[tone]}`}>
      <p className={`text-sm font-semibold ${ink[tone]}`}>{title}</p>
      <div className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-2">{children}</div>
    </div>
  );
}

export function Formula({ children }: { children: string }) {
  return (
    <span className="formula" dir="ltr">
      {formulaParts(children).map((p, i) => (p.sub ? <sub key={i}>{p.text}</sub> : <span key={i}>{p.text}</span>))}
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "charge";
}) {
  const styles = {
    charge: "bg-charge text-charge-ink hover:bg-charge-strong",
    primary: "bg-ink text-paper hover:bg-ink/85",
    secondary: "border border-ink/15 bg-transparent text-ink hover:border-ink/40",
    ghost: "text-ink-2 hover:text-ink",
  } as const;
  const cls = `group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[0.98rem] font-medium transition ${styles[variant]}`;
  const inner = (
    <>
      {children}
      {variant === "ghost" && <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />}
    </>
  );
  return /^(https?:|mailto:)/.test(href) ? (
    <a href={href} className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "accent" }) {
  const tones = {
    neutral: "bg-ink/[0.05] text-ink-2",
    good: "bg-good-soft text-good",
    warn: "bg-warn-soft text-warn",
    bad: "bg-bad-soft text-bad",
    accent: "bg-accent-soft text-accent",
  } as const;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-ink/[0.05] px-1.5 py-0.5 font-mono text-[0.84em] text-ink">{children}</code>;
}

/** A table with the site's look; the columns scroll on a narrow screen. */
export function DataTable({
  head,
  rows,
  caption,
  align,
}: {
  head: React.ReactNode[];
  rows: React.ReactNode[][];
  caption?: React.ReactNode;
  align?: ("left" | "right")[];
}) {
  return (
    <div className="overflow-x-auto rounded-[22px] bg-surface shadow-[var(--shadow)]">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        {caption && <caption className="px-5 pt-4 text-start text-xs text-muted">{caption}</caption>}
        <thead>
          <tr>
            {head.map((h, i) => (
              <th
                key={i}
                scope="col"
                className={`whitespace-nowrap border-b border-rule px-5 py-3 font-medium text-ink ${
                  align?.[i] === "right" ? "text-end" : "text-start"
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-rule first:border-t-0">
              {r.map((c, j) => (
                <td
                  key={j}
                  className={`px-5 py-3 align-top text-ink-2 ${align?.[j] === "right" ? "text-end tabular-nums" : ""}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
