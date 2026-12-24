"use client";

import { useEffect, useId, useState } from "react";

/**
 * Tabs with the arrow, Home and End keys. Tabs of the same `group` follow each other: whoever picks Windows once sees
 * Windows in every step of the page.
 */
export function Tabs({ tabs, label = "Options", group }: { tabs: { label: string; content: React.ReactNode }[]; label?: string; group?: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  useEffect(() => {
    if (!group) return;
    const follow = (e: Event) => setActive((e as CustomEvent<number>).detail);
    window.addEventListener(`tabs:${group}`, follow);
    return () => window.removeEventListener(`tabs:${group}`, follow);
  }, [group]);
  const choose = (i: number) => {
    setActive(i);
    if (group) window.dispatchEvent(new CustomEvent(`tabs:${group}`, { detail: i }));
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="inline-flex max-w-full rounded-lg border border-rule bg-surface-2 p-1">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            type="button"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => choose(i)}
            onKeyDown={(e) => {
              const last = tabs.length - 1;
              const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
              if (next === undefined) return;
              e.preventDefault();
              choose(next);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
            className={`rounded-md px-3.5 py-2 text-sm transition ${
              active === i ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={active !== i}
          className="mt-4"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
