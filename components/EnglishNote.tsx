"use client";

import { useEffect, useState } from "react";
import { Languages, X } from "lucide-react";

/** A small notice, in the reader's language, that this page is in English. Dismissed for the session. */
export function EnglishNote({ title, body, lang, dir }: { title: string; body: string; lang: string; dir: "ltr" | "rtl" }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      setShow(sessionStorage.getItem("mme-en-note") !== "1");
    } catch {
      setShow(true);
    }
  }, []);
  if (!show) return null;
  return (
    <div
      role="note"
      lang={lang}
      dir={dir}
      className="fixed bottom-4 start-4 z-40 flex max-w-[min(26rem,calc(100vw-2rem))] items-start gap-3 rounded-[20px] bg-surface p-4 text-ink shadow-[0_24px_60px_-20px_rgb(10_16_36/0.5)] ring-1 ring-ink/10"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Languages className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <p className="text-sm leading-relaxed text-ink-2">
        <span className="block font-medium text-ink">{title}</span>
        {body}
      </p>
      <button
        type="button"
        onClick={() => {
          setShow(false);
          try {
            sessionStorage.setItem("mme-en-note", "1");
          } catch {}
        }}
        className="-me-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
        aria-label="×"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
