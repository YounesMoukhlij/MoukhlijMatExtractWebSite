"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useI18n } from "./i18n";

/**
 * A shell snippet on a night panel, with a copy button. Lines are split into command and `# comment`, so the
 * comment reads as an annotation and is left out of what is copied.
 */
export function CodeBlock({ code, title, className = "" }: { code: string; title?: string; className?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const commands = lines
    .map((l) => l.replace(/\s+#\s.*$/, "").replace(/^#.*$/, ""))
    .filter((l) => l.trim())
    .join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(commands);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard refused: nothing to do */
    }
  };

  return (
    <div dir="ltr" className={`overflow-hidden rounded-[20px] bg-night text-start text-[#e6e9f2] ${className}`}>
      <div className="flex items-center justify-between px-5 pb-1 pt-3.5">
        <span className="text-xs text-white/60">{title ?? "terminal"}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-white/60 transition hover:bg-white/10 hover:text-white"
          title={t.common.copyCommands}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? t.common.copied : t.common.copy}
        </button>
      </div>
      <pre tabIndex={0} className="overflow-x-auto px-5 pb-4 pt-1 font-mono text-[0.8rem] leading-[1.8]">
        {lines.map((line, i) => {
          if (/^\s*#/.test(line)) return <div key={i} className="italic text-white/60">{line}</div>;
          const m = /^(.*?)(\s+#\s.*)$/.exec(line);
          return (
            <div key={i}>
              {line.trim() && <span className="select-none text-ion/70">❯ </span>}
              {m ? (
                <>
                  {m[1]}
                  <span className="italic text-white/60">{m[2]}</span>
                </>
              ) : (
                line
              )}
            </div>
          );
        })}
      </pre>
    </div>
  );
}
