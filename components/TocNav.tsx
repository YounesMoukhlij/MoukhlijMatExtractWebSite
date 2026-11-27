"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/content";

/** The headings of the page, the one being read marked as you scroll. */
export function TocNav({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="On this page" className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto text-[0.8rem]">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">On this page</p>
      <ul className="mt-3 space-y-1 border-s border-rule">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={`-ms-px block border-s py-0.5 leading-snug transition ${h.depth === 3 ? "ps-6" : "ps-3"} ${
                active === h.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
