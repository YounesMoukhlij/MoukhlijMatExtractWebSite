"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Download, FileCode, FileText, Globe, Menu, X } from "lucide-react";
import Link, { useI18n } from "@/components/i18n";
import { Wordmark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { docsMenu, site } from "@/lib/site";
import { localeInfo, locales, switchLocale, type Locale } from "@/lib/i18n/config";

/** Closes a popover on an outside click or Escape. */
function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, ref]);
}

/** The languages, each in its own name; the choice is remembered (cookie read by scripts/pages-fallbacks.mjs). */
function LanguageMenu({ onNight, align = "end" }: { onNight: boolean; align?: "start" | "end" }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), ref);

  const choose = (l: Locale) => {
    document.cookie = `mme-lang=${l}; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
    router.push(switchLocale(pathname, l) + window.location.hash);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${t.nav.language}: ${lang}`}
        className={`flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium uppercase transition ${
          onNight ? "bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/20" : "bg-ink/[0.06] text-ink hover:bg-ink/10"
        }`}
      >
        <Globe className="h-[18px] w-[18px]" aria-hidden="true" />
        {lang}
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t.nav.language}
          className={`absolute ${align === "start" ? "start-0" : "end-0"} top-full z-20 mt-3 max-h-[60vh] w-56 overflow-y-auto rounded-3xl bg-surface p-2 text-ink shadow-[0_24px_60px_-20px_rgb(10_16_36/0.45)] ring-1 ring-ink/10`}
        >
          {locales.map((l) => (
            <li key={l} role="option" aria-selected={l === lang}>
              <button
                type="button"
                lang={l}
                dir={localeInfo[l].dir}
                onClick={() => choose(l)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-start text-[0.95rem] hover:bg-paper ${
                  l === lang ? "bg-paper" : ""
                }`}
              >
                <span>
                  {localeInfo[l].native}
                  <span className="ms-2 text-xs text-muted">{localeInfo[l].english}</span>
                </span>
                {l === lang && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The two downloads of the methodology. Files of public/, so plain links. */
function MethodologyLinks({ className = "", onChoose }: { className?: string; onChoose?: () => void }) {
  const { t } = useI18n();
  const formats = [
    { href: site.methodology.pdf, label: t.nav.methodologyPdf, Icon: FileText },
    { href: site.methodology.tex, label: t.nav.methodologyTex, Icon: FileCode },
  ];
  return (
    <ul className={className}>
      {formats.map(({ href, label, Icon }) => (
        <li key={href}>
          <a href={href} download onClick={onChoose} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[0.92rem] hover:bg-paper">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The "Methodology" button of the bar: a PDF to read, or the LaTeX source. */
function MethodologyMenu({ solid }: { solid: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), ref);
  return (
    <div ref={ref} className="relative hidden xl:block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="methodology-menu"
        onClick={() => setOpen((o) => !o)}
        className={`flex h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[0.88rem] font-medium transition min-[90rem]:px-5 min-[90rem]:text-[0.95rem] ${
          solid ? "border-ink/20 hover:border-ink/50" : "border-white/45 hover:border-white hover:bg-white/10"
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t.nav.methodology}
      </button>
      {open && (
        <div
          id="methodology-menu"
          className="absolute end-0 top-full z-10 mt-3 w-max min-w-full rounded-3xl bg-surface p-2 text-ink shadow-[0_24px_60px_-20px_rgb(10_16_36/0.45)] ring-1 ring-ink/10"
        >
          <MethodologyLinks onChoose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

/**
 * Over the night panel at the top of every page: white logo, a pill of links, an outlined pill button.
 * Once the page scrolls, the whole bar becomes one frosted pill.
 * From 1280 to 1440 px the bar is set tighter: the French and Spanish labels would not fit otherwise.
 */
export function SiteHeader() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const docsRef = useRef<HTMLLIElement>(null);
  useDismiss(docsOpen, () => setDocsOpen(false), docsRef);

  useEffect(() => {
    setOpen(false);
    setDocsOpen(false);
  }, [pathname]);

  // Escape closes the phone menu, as it does the other popovers
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nav = [
    { href: "/about", label: t.nav.about },
    { href: "/method", label: t.nav.method },
    { href: "/validation", label: t.nav.validation },
    { href: "/docs", label: t.nav.docs, menu: true },
    { href: "/reviewers", label: t.nav.reviewers },
  ];
  const local = (href: string) => `/${lang}${href}`;
  const isActive = (href: string) => pathname === local(href) || pathname.startsWith(local(href) + "/");
  // The see-through, white header needs the night panel behind it; a page that does not open with one (the 404)
  // gets the solid header from the start, or the logo and buttons would be white on the light page.
  const [overPanel, setOverPanel] = useState(true);
  useEffect(() => {
    const panel = document.querySelector("#main .night-panel");
    setOverPanel(!!panel && panel.getBoundingClientRect().top + window.scrollY < 120);
  }, [pathname]);
  const solid = scrolled || open || !overPanel;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5">
      <div
        className={`mx-auto flex h-[60px] max-w-[1360px] items-center justify-between gap-3 rounded-full ps-4 pe-2 sm:ps-7 transition-all duration-300 ${
          solid
            ? "bg-surface/80 text-ink shadow-[0_8px_30px_-12px_rgb(10_16_36/0.35)] ring-1 ring-ink/10 backdrop-blur-xl"
            : "bg-transparent text-white"
        }`}
      >
        <Link href="/" className="shrink-0 rounded-full" aria-label={t.nav.home}>
          <span dir="ltr">
            <Wordmark onNight={!solid} />
          </span>
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul
            className={`flex items-center gap-1 rounded-full px-2 py-1.5 transition ${
              solid ? "bg-transparent" : "bg-surface text-ink shadow-[0_10px_30px_-10px_rgb(0_0_0/0.35)]"
            }`}
          >
            {nav.map((item) =>
              item.menu ? (
                <li key={item.href} ref={docsRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={docsOpen}
                    aria-haspopup="true"
                    onClick={() => setDocsOpen((o) => !o)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.88rem] transition min-[90rem]:px-4 min-[90rem]:text-[0.95rem] ${
                      isActive(item.href) ? "bg-ink/[0.06]" : "hover:bg-ink/[0.05]"
                    }`}
                  >
                    {item.label}
                    <ChevronDown className={`h-4 w-4 transition-transform ${docsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {docsOpen && (
                    <div className="absolute left-1/2 top-full z-10 mt-3 w-[22rem] -translate-x-1/2 rounded-3xl bg-surface p-2 text-ink shadow-[0_24px_60px_-20px_rgb(10_16_36/0.45)] ring-1 ring-ink/10">
                      <Link href="/docs" className="block rounded-2xl px-4 py-3 hover:bg-paper">
                        <span className="block text-[0.95rem] font-medium">{t.nav.allDocs}</span>
                        <span className="block text-xs text-muted">{t.nav.allDocsNote}</span>
                      </Link>
                      <div className="mx-4 my-1 h-px bg-rule" />
                      {docsMenu.map((d, i) => (
                        <Link key={d.href} href={d.href} className="block rounded-2xl px-4 py-2.5 hover:bg-paper">
                          <span className="block text-[0.92rem]">{t.nav.menu[i]?.[0] ?? d.label}</span>
                          <span className="block text-xs text-muted">{t.nav.menu[i]?.[1] ?? d.note}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block whitespace-nowrap rounded-full px-2.5 py-2 text-[0.88rem] transition min-[90rem]:px-4 min-[90rem]:text-[0.95rem] ${
                      isActive(item.href) ? "bg-ink/[0.06]" : "hover:bg-ink/[0.05]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <MethodologyMenu solid={solid} />
          <Link
            href="/get-started"
            className={`hidden h-11 items-center whitespace-nowrap rounded-full border px-6 text-[0.95rem] font-medium transition sm:flex xl:px-4 xl:text-[0.88rem] min-[90rem]:px-6 min-[90rem]:text-[0.95rem] ${
              solid ? "border-ink/20 hover:border-ink/50" : "border-white/45 hover:border-white hover:bg-white/10"
            }`}
          >
            {t.nav.getStarted}
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageMenu onNight={!solid} />
            <ThemeToggle onNight={!solid} />
          </div>
          <button
            type="button"
            className={`flex h-11 w-11 items-center justify-center rounded-full xl:hidden ${solid ? "bg-ink/[0.06]" : "bg-white/15"}`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="mx-auto mt-2 max-w-[1360px] rounded-[28px] bg-surface p-3 text-ink shadow-[0_24px_60px_-20px_rgb(10_16_36/0.45)] ring-1 ring-ink/10 xl:hidden"
        >
          {[
            ...nav.filter((n) => !n.menu),
            ...docsMenu.map((d, i) => ({ href: d.href as string, label: t.nav.menu[i]?.[0] ?? d.label })).filter((d) => ["/explore", "/laboratories"].includes(d.href)),
            { href: "/docs", label: t.nav.documentation },
            { href: "/get-started", label: t.nav.getStarted },
          ].map(
            (item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-2xl px-4 py-3 text-[1rem] ${isActive(item.href) ? "bg-paper" : ""}`}
              >
                {item.label}
              </Link>
            ),
          )}
          <div className="px-4 py-3">
            <p className="text-[1rem]">{t.nav.methodology}</p>
            <MethodologyLinks className="-mx-3 mt-1" />
          </div>
          {/* on a phone, the language and the theme live here */}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-rule px-2 pt-3 sm:hidden">
            <LanguageMenu onNight={false} align="start" />
            <ThemeToggle onNight={false} />
          </div>
        </nav>
      )}
    </header>
  );
}
