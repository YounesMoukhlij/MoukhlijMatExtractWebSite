"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useI18n } from "./i18n";

/** Copies the e-mail address, for visitors whose computer has no mail program set up for e-mail links. */
export function CopyEmail({ email, onNight = false }: { email: string; onNight?: boolean }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard refused: the address is still written on the button beside */
        }
      }}
      aria-label={`${copied ? t.common.copied : t.common.copy}: ${email}`}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.85rem] transition ${
        onNight ? "border-white/30 text-white/85 hover:border-white hover:bg-white/10" : "border-ink/20 text-ink-2 hover:border-ink/50"
      }`}
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? t.common.copied : t.common.copy}</span>
    </button>
  );
}
