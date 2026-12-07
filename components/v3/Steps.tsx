"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Step = { n: string; name: string; title: string; text: string; tags: string[]; src: string; alt: string };

const AUTO_MS = 6500;

/**
 * Five tabs, one per stage. They step on by themselves while the section is
 * on screen (a bar under the active tab shows the wait), and stop for good
 * as soon as someone picks one.
 */
export function Steps({ steps }: { steps: Step[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
    if (reduced) setAuto(false);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !seen) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % steps.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [auto, seen, i, steps.length]);

  // On phones the tabs scroll sideways: keep the active one in view.
  useEffect(() => {
    const t = tabs.current[i];
    const bar = t?.parentElement;
    if (t && bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - 24, behavior: "smooth" });
  }, [i]);

  const pick = (n: number) => {
    setAuto(false);
    setI(n);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + steps.length) % steps.length;
    pick(n);
    tabs.current[n]?.focus();
  };

  const s = steps[i];
  return (
    <div className={`v3-steps ${auto && seen ? "auto" : ""}`} ref={root}>
      <div role="tablist" aria-label="The five stages" aria-orientation="vertical" className="tabs" onKeyDown={onKey}>
        {steps.map((st, n) => (
          <button
            key={st.n}
            ref={(el) => {
              tabs.current[n] = el;
            }}
            role="tab"
            id={`v3-tab-${n}`}
            aria-selected={n === i}
            aria-controls="v3-step-panel"
            tabIndex={n === i ? 0 : -1}
            onClick={() => pick(n)}
            type="button"
          >
            <small>{st.n}</small>
            {st.name}
            {n === i ? <span className="bar" key={`${i}-${auto}`} style={{ animationDuration: `${AUTO_MS}ms` }} /> : null}
          </button>
        ))}
      </div>
      <div className="photo">
        {steps.map((st, n) => (
          <Image
            key={st.src}
            src={st.src}
            alt={n === i ? st.alt : ""}
            aria-hidden={n === i ? undefined : true}
            width={1536}
            height={2048}
            sizes="(min-width: 1024px) 30vw, 90vw"
            className={n === i ? "on" : ""}
          />
        ))}
      </div>
      <div role="tabpanel" id="v3-step-panel" aria-labelledby={`v3-tab-${i}`} className="panel" key={i}>
        <p className="tags">{s.tags.join(" · ")}</p>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
      </div>
    </div>
  );
}
