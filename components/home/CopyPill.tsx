"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useI18n } from "@/components/i18n";

/** The install command as one big pill: click to copy. */
export function CopyPill({ text }: { text: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard refused */
        }
      }}
      className="group inline-flex max-w-full items-center gap-4 rounded-full bg-white/10 py-2.5 ps-6 pe-2.5 ring-1 ring-white/20 backdrop-blur transition hover:bg-white/15"
      aria-label={`${t.common.copy}: ${text}`}
      dir="ltr"
    >
      <span className="truncate font-mono text-[0.95rem] text-white sm:text-[1.08rem]">
        <span className="text-ion/80">❯ </span>
        {text}
      </span>
      <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-charge px-5 text-sm font-medium text-charge-ink transition group-hover:bg-charge-strong">
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? t.common.copied : t.common.copy}
      </span>
    </button>
  );
}
