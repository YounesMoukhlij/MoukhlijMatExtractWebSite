"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Elements marked `data-reveal` rise into view when they scroll into the viewport. Without JavaScript, with
 * reduced motion, or in print, they are simply shown (see globals.css: only `.js` hides them first).
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("js");
      return;
    }
    root.classList.add("js");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    // A safety net: anything at or above the bottom of the screen is shown, even if the observer never saw it
    // cross (a fast fling, a jump to an anchor, a busy frame): nothing the reader has reached stays invisible.
    const sweep = () =>
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-in");
          io.unobserve(el);
        }
      });
    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), sweep()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", sweep);
    const timer = window.setTimeout(sweep, 1800);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", sweep);
    };
  }, [pathname]);

  return null;
}
