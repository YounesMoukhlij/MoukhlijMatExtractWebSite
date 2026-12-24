"use client";

import { useState } from "react";

/** A citation to copy. `wrap` for a reference written as a sentence (APA), which reads as prose, not code. */
export function CitationBlock({ label, text, wrap = false }: { label: string; text: string; wrap?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-[20px] bg-surface shadow-[var(--shadow)]">
      <div className="flex items-center justify-between border-b border-rule bg-surface-2 px-4 py-2">
        <span className="text-sm font-medium text-ink">{label}</span>
        <button
          type="button"
          className="rounded-md px-2 py-1 font-mono text-[0.7rem] text-muted transition hover:bg-surface hover:text-ink"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            } catch {
              /* clipboard refused */
            }
          }}
        >
          {copied ? "copied ✓" : "copy"}
        </button>
      </div>
      <pre tabIndex={wrap ? undefined : 0} className={`${wrap ? "whitespace-pre-wrap break-words" : "overflow-x-auto whitespace-pre"} px-4 py-4 font-mono text-[0.8rem] leading-[1.7] text-ink-2`}>{text}</pre>
    </div>
  );
}
