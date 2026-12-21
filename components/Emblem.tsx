import { existsSync } from "node:fs";
import { join } from "node:path";
import { affiliations, type Affiliation } from "@/lib/affiliations";
import { asset } from "@/lib/site";

function logoFile(id: string) {
  return ["svg", "png", "webp", "jpg"].map((ext) => `${id}.${ext}`).find((f) => existsSync(join(process.cwd(), "public", "logos", f)));
}

const heights = { sm: "h-7", md: "h-11", lg: "h-14" } as const;

/**
 * An institution's official logo (public/logos/<id>.*), or — for a laboratory that publishes none — its acronym in a
 * plain badge, which does not pretend to be a logo.
 */
export function Emblem({
  id,
  size = "md",
  link = false,
  className = "",
}: {
  id: Affiliation["id"];
  size?: keyof typeof heights;
  link?: boolean;
  className?: string;
}) {
  const a = affiliations[id];
  const file = logoFile(id);
  const inner = file ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(`/logos/${file}`)}
      alt={`${a.name} (${a.short})`}
      className={`${heights[size]} w-auto object-contain dark:box-content dark:rounded-lg dark:bg-white dark:px-2 dark:py-1`}
      loading="lazy"
    />
  ) : (
    <span
      className={`inline-flex ${heights[size]} items-center gap-2 rounded-xl border border-ink/15 bg-surface px-3 text-ink`}
      title={a.name}
      aria-label={`${a.name} (${a.short})`}
    >
      <svg viewBox="0 0 32 32" className="h-[55%] w-auto" aria-hidden="true">
        <rect x="4" y="5" width="24" height="5" rx="2.5" fill="currentColor" />
        <rect x="4" y="13.5" width="24" height="5" rx="2.5" fill="currentColor" opacity="0.3" />
        <rect x="4" y="22" width="24" height="5" rx="2.5" fill="currentColor" />
        <circle cx="21" cy="16" r="3.4" fill="#1f9fd1" />
      </svg>
      <span className={`font-medium tracking-tight ${size === "sm" ? "text-[0.78rem]" : size === "md" ? "text-[1rem]" : "text-[1.2rem]"}`}>
        {a.short}
      </span>
    </span>
  );
  const cls = `inline-flex shrink-0 items-center ${className}`;
  return link && a.href ? (
    <a href={a.href} className={`${cls} transition hover:opacity-80`} title={`${a.name} — official website`}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
