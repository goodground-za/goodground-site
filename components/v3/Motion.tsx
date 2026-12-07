"use client";

import { useEffect } from "react";

/**
 * The page's motion, in one place (Figma "V3 / Motion notes" 72:1150).
 *
 *  - `[data-reveal]` and `.v3-lines` fade and rise in once, when they enter.
 *  - `[data-scrub]` elements get `--p`, their 0 to 1 progress through the
 *    viewport, every frame they are visible. CSS turns that into the hero
 *    parallax, the swirl that draws itself, the tilting price card and the
 *    stacked fact cards.
 *
 * Nothing is hidden unless `html.js` is set, and with reduced motion (or the
 * stored "Pause motion" choice) every element is shown at its end state.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.dataset.motion === "off";
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-stagger], .v3-lines"));

    if (reduced) {
      reveals.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    reveals.forEach((el) => io.observe(el));

    const scrubs = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]"));
    const visible = new Set<HTMLElement>();
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target as HTMLElement);
        else visible.delete(e.target as HTMLElement);
      }
      tick();
    });
    scrubs.forEach((el) => vio.observe(el));

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        // 0 when the top enters at the bottom of the screen, 1 when the bottom leaves at the top.
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        el.style.setProperty("--p", p.toFixed(4));
      });
      // The nav tucks away on the way down and comes back on the way up.
      const y = window.scrollY;
      root.classList.toggle("v3-scrolled", y > 40);
      root.classList.toggle("v3-down", y > last && y > 400);
      last = y;
    };
    let last = window.scrollY;
    const tick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    update();

    return () => {
      io.disconnect();
      vio.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove("v3-scrolled", "v3-down");
    };
  }, []);
  return null;
}
