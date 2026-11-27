"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

/** Sets the theme (the reader's choice, else the system's) and the `js` class that lets reveals start hidden. */
function applyTheme() {
  try {
    const d = document.documentElement;
    let t = localStorage.getItem("mme-theme");
    if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    d.dataset.theme = t;
  } catch {}
  try {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window)
      document.documentElement.classList.add("js");
  } catch {}
}

const CODE = `(${applyTheme.toString()})()`;
const subscribe = () => () => {};

/**
 * Sets the theme before the first paint, so a dark page never flashes light.
 *
 * On the first load it is an inline script in the HTML the server sends, kept while hydrating so the markup
 * matches. After that React would only create a <script> it never runs (and warn about it) whenever the root layout
 * renders again in the browser — a switch to another language, a 404 — and that render also rewrites <html>,
 * dropping data-theme. So later renders put no script in the page and set the theme again before paint instead.
 */
export function ThemeScript() {
  const fromServer = useSyncExternalStore(
    subscribe,
    () => false, // a render in the browser after hydration
    () => true, // the server render, and hydration
  );
  useLayoutEffect(applyTheme);
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: CODE }} /> : null;
}
