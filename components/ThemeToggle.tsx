"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "./i18n";

/** Light ↔ dark. The first visit follows the system; a choice made here is remembered. */
export function ThemeToggle({ onNight = false }: { onNight?: boolean }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    // follow the system while the reader has not chosen
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("mme-theme");
      } catch {}
      if (stored) return;
      const next = mq.matches ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("mme-theme", next);
    } catch {
      /* private mode: the choice lasts for this page */
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
        onNight ? "bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/20" : "bg-ink/[0.06] text-ink hover:bg-ink/10"
      }`}
      aria-label={theme === "dark" ? t.nav.toLight : t.nav.toDark}
      title={theme === "dark" ? t.nav.toLight : t.nav.toDark}
    >
      {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
