"use client";

import { useEffect, useRef } from "react";

/**
 * The line that runs down every page.
 *
 * It is drawn from markers in the page (`data-ln`, see Ln in ui.tsx), read in
 * document order, so it always follows the real layout at any width. Markers
 * hidden by CSS are skipped, which is how phones get their own route.
 *
 *   start  begin here, on side data-x ("l", "r", or a number of design units)
 *   to     cross to side data-x at this height
 *   box    frame this element, then carry on down the same side. With
 *          data-gate (0 to 1) only that much of the frame is painted, and the
 *          line waits there: the start form uses it as its progress bar
 *   loop   circle this element, leaving from its right
 *   path   draw data-d (design units, relative to this element)
 *   end    stop here
 *
 * Scrolling draws it, and the painter walks at its tip. With reduced motion
 * the line is simply there, complete.
 */
const NS = "http://www.w3.org/2000/svg";

type Piece = { d: string; len: number; from: number; probe: SVGPathElement; copies: SVGPathElement[]; shown: number };
type Cmd = { t: string; x: string; y: number; el: HTMLElement; r: DOMRect };

export function Line() {
  const svgRef = useRef<SVGSVGElement>(null);
  const manRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const svg = svgRef.current!;
    const man = manRef.current!;
    const page = svg.parentElement!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => reduce.matches || document.documentElement.dataset.motion === "off";

    let pieces: Piece[] = [];
    let total = 0;
    let marks: { l: number; y: number }[] = [];
    let cur = 0;
    let target = 0;
    let frame = 0;
    let last = 0;
    let lead = 0;
    let gate: { el: HTMLElement; i: number } | null = null;

    const build = () => {
      const box = page.getBoundingClientRect();
      const W = box.width;
      const H = page.offsetHeight;
      const phone = W < 760;
      const u = phone ? Math.min(W, 520) / 390 : Math.min(W, 1760) / 1440;
      const rail = (phone ? 26 : 62) * u;
      const left = phone ? rail : (W - 1440 * u) / 2 + rail;
      const right = W - left;
      const sw = (phone ? 11 : 28) * u;
      const R = (phone ? 44 : 110) * u;
      const xOf = (x: string) => (x === "l" ? left : x === "r" ? right : (phone ? 0 : (W - 1440 * u) / 2) + Number(x) * u);
      lead = (phone ? 12 : 30) * u;

      const cmds: Cmd[] = [...page.querySelectorAll<HTMLElement>("[data-ln]")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { t: el.dataset.ln!, x: (phone && el.dataset.mx) || (el.dataset.x ?? "r"), y: Math.round(r.top - box.top), el, r };
        });

      // --- route ------------------------------------------------------------
      const routes: string[] = [];
      // A frame with no line leading to it is drawn as soon as its top is in view.
      const early: Record<number, number> = {};
      gate = null;
      let x = 0;
      let y = 0;
      let d = "";
      const n = (v: number) => v.toFixed(1);
      const go = (px: number, py: number) => ((d += ` L${n(px)} ${n(py)}`), (x = px), (y = py));
      const arc = (r: number, sweep: number, px: number, py: number) => ((d += ` A${n(r)} ${n(r)} 0 0 ${sweep} ${n(px)} ${n(py)}`), (x = px), (y = py));
      const cut = () => {
        if (d.includes(" ")) routes.push(d);
        d = "";
      };
      const pen = (px: number, py: number) => (cut(), (d = `M${n(px)} ${n(py)}`), (x = px), (y = py));

      cmds.forEach((c, i) => {
        if (c.t === "start") return pen(xOf(c.x), c.y);
        if (c.t === "path") {
          const s = c.r.width / Number(c.el.dataset.w);
          const ox = c.r.left - box.left;
          const strokes = c.el.dataset.d!.split("|");
          strokes.forEach((stroke, k) => {
            // Already drawing on this side: run down to where the shape begins.
            const from = stroke.match(/-?[\d.]+/g)!.map(Number);
            if (k === 0 && d && Math.abs(ox + from[0] * s - x) < 3) go(x, c.y + from[1] * s);
            cut();
            let odd = 0;
            let lx = 0;
            let ly = 0;
            d = stroke
              .trim()
              .replace(/[A-Z]|-?[\d.]+/g, (t) => {
                if (/[A-Z]/.test(t)) return ((odd = 0), t);
                const v = odd++ % 2 ? (ly = c.y + Number(t) * s) : (lx = ox + Number(t) * s);
                return n(v);
              });
            x = lx;
            y = ly;
          });
          // An icon that ends on a side carries on down that side.
          if (c.el.dataset.join) {
            const jx = xOf(c.el.dataset.join);
            if (Math.abs(jx - x) > 1) go(jx, y);
            pen(jx, y - 1);
          } else cut();
          return;
        }
        if (c.t === "box") {
          const pad = 0;
          const t = c.y - pad;
          const b = c.y + c.r.height + pad;
          const mine = xOf(c.x);
          const other = Math.abs(c.r.left - box.left - mine) < Math.abs(c.r.right - box.left - mine) ? c.r.right - box.left : c.r.left - box.left;
          const s = other < mine ? -1 : 1;
          const r = Number(c.el.dataset.r ?? (phone ? 30 : 70)) * u;
          const cw = s < 0 ? 1 : 0;
          if (c.el.dataset.gate) {
            pen(mine, b);
            early[routes.length] = t;
            gate = { el: c.el, i: routes.length };
            go(mine, t + r);
            arc(r, 1 - cw, mine + s * r, t);
            go(other - s * r, t);
            arc(r, 1 - cw, other, t + r);
            go(other, b - r);
            arc(r, 1 - cw, other - s * r, b);
            go(mine, b);
            return pen(mine, b - 1);
          }
          if (d && Math.abs(x - mine) < 2) go(mine, b);
          else {
            pen(mine, b);
            early[routes.length] = t;
          }
          go(other - s * r, b);
          if (r) arc(r, cw, other, b - r);
          go(other, t + r);
          if (r) arc(r, cw, other - s * r, t);
          go(mine + s * r, t);
          if (r) arc(r, cw, mine, t + r);
          go(mine, b - r);
          pen(mine, b - r - 1);
          return;
        }
        if (!d) return;
        if (c.t === "end") {
          go(x, c.y);
          return cut();
        }
        if (c.t === "loop") {
          const l = c.r.left - box.left + sw / 2;
          const rr = c.r.right - box.left - sw / 2;
          const m = c.y + c.r.height / 2;
          const rad = (rr - l) / 2;
          if (Math.abs(x - l) > 2) {
            const k = Math.min(R, Math.abs(l - x) / 2);
            const s = Math.sign(l - x);
            const at = m - rad - k;
            go(x, at - k);
            arc(k, s > 0 ? 0 : 1, x + s * k, at);
            go(l - s * k, at);
            arc(k, s > 0 ? 1 : 0, l, at + k);
          }
          go(l, m);
          arc(rad, 0, rr, m);
          arc(rad, 0, l, m);
          pen(l, m);
          arc(rad, 0, rr, m);
          return;
        }
        // to
        const tx = xOf(c.x);
        const dx = Math.abs(tx - x);
        if (dx < 2) return go(tx, c.y);
        const s = Math.sign(tx - x);
        const next = cmds[i + 1];
        const below = next ? Math.max(8, (next.y - c.y) / (next.t === "to" ? 2 : 1)) : R;
        const r1 = Math.max(0, Math.min(R, dx / 2, c.y - y));
        const r2 = Math.min(R, dx / 2, below);
        go(x, c.y - r1);
        if (r1 > 1) arc(r1, s > 0 ? 0 : 1, x + s * r1, c.y);
        go(tx - s * r2, c.y);
        arc(r2, s > 0 ? 1 : 0, tx, c.y + r2);
        pen(tx, c.y + r2 - 1);
      });
      cut();

      // --- where it is white, paint on soil, or blue on paper ---------------
      const zones = { paint: [] as [number, number][], blue: [] as [number, number][] };
      page.querySelectorAll<HTMLElement>("section.soil, section.white, .zone").forEach((el) => {
        const r = el.getBoundingClientRect();
        zones[el.classList.contains("soil") ? "paint" : "blue"].push([Math.round(r.top - box.top), Math.round(r.bottom - box.top)]);
      });
      const special = [...zones.paint, ...zones.blue].sort((a, b) => a[0] - b[0]);
      const plain: [number, number][] = [];
      let at = 0;
      special.forEach(([a, b]) => {
        if (a > at) plain.push([at, a]);
        at = Math.max(at, b);
      });
      if (at < H) plain.push([at, H]);

      svg.replaceChildren();
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const defs = svg.appendChild(document.createElementNS(NS, "defs"));
      const pw = 40 * (phone ? 0.42 : 1) * u;
      const gap = right - left;
      defs.innerHTML = `<pattern id="so-paint" patternUnits="userSpaceOnUse" x="${left - pw / 2}" y="0" width="${gap}" height="${pw * 16.6}"><image href="/so/paint.webp" y="${-pw * 0.6}" width="${pw}" height="${pw * 17.8}" preserveAspectRatio="none"/></pattern>`;
      const group = (id: string, rects: [number, number][]) => {
        if (!rects.length) return null;
        defs.insertAdjacentHTML("beforeend", `<clipPath id="so-${id}">${rects.map(([a, b]) => `<rect x="0" y="${a}" width="${W}" height="${b - a}"/>`).join("")}</clipPath>`);
        const g = svg.appendChild(document.createElementNS(NS, "g"));
        g.setAttribute("clip-path", `url(#so-${id})`);
        return g;
      };
      const groups = [
        { g: group("w", plain), rects: plain, stroke: "#fff", w: sw },
        { g: group("p", zones.paint), rects: zones.paint, stroke: "url(#so-paint)", w: pw },
        { g: group("b", zones.blue), rects: zones.blue, stroke: "#1b3fc4", w: sw },
      ];

      total = 0;
      marks = [];
      let top = -Infinity;
      pieces = routes.map((route, i) => {
        const probe = document.createElementNS(NS, "path");
        probe.setAttribute("d", route);
        const len = probe.getTotalLength();
        const from = total;
        let lo = Infinity;
        let hi = -Infinity;
        // The painted texture is a vertical strip on each side: anything else on soil is plain paint.
        let strip = true;
        const steps = Math.max(2, Math.ceil(len / 50));
        for (let k = 0; k <= steps; k++) {
          const p = probe.getPointAtLength((len * k) / steps);
          top = Math.max(top, early[i] ?? p.y);
          if (Math.abs(p.x - left) > 2 && Math.abs(p.x - right) > 2 && zones.paint.some(([a, b]) => p.y > a && p.y < b)) strip = false;
          lo = Math.min(lo, p.y);
          hi = Math.max(hi, p.y);
          marks.push({ l: from + (len * k) / steps, y: top });
        }
        const copies: SVGPathElement[] = [];
        groups.forEach(({ g, rects, stroke, w }) => {
          if (!g || !rects.some(([a, b]) => hi + w > a && lo - w < b)) return;
          const p = g.appendChild(document.createElementNS(NS, "path"));
          p.setAttribute("d", route);
          p.setAttribute("fill", "none");
          p.setAttribute("stroke", stroke.startsWith("url") && !strip ? "#efe8de" : stroke);
          p.setAttribute("stroke-width", String(w));
          p.setAttribute("stroke-linejoin", "round");
          if (gate?.i === i) {
            // The part still to paint.
            const faint = p.cloneNode() as SVGPathElement;
            faint.setAttribute("opacity", "0.4");
            p.before(faint);
          }
          p.style.strokeDasharray = `${len + 1} ${len + 1}`;
          copies.push(p);
        });
        total += len;
        return { d: route, len, from, probe, copies, shown: -1 };
      });
      man.style.display = pieces.length ? "" : "none";
      aim();
      if (still()) cur = target;
      else cur = Math.min(cur, total);
      paint();
      wake();
    };

    const aim = () => {
      follow();
      const p = gate && pieces[gate.i];
      const open = Number(gate?.el.dataset.gate);
      if (p && open < 1) target = Math.min(target, p.from + p.len * open);
    };

    const follow = () => {
      if (still()) return void (target = total);
      const r = page.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom <= vh + 4) return void (target = total);
      const y = -r.top + vh * 0.62;
      let lo = 0;
      let hi = marks.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (marks[mid].y <= y) lo = mid;
        else hi = mid - 1;
      }
      target = marks.length ? Math.max(marks[lo].l, Math.min(60, total)) : 0;
    };

    const paint = () => {
      let tip: Piece | undefined;
      pieces.forEach((p) => {
        const shown = Math.max(0, Math.min(p.len, cur - p.from));
        if (cur >= p.from && (shown > 0 || !tip)) tip = p;
        if (shown === p.shown) return;
        p.shown = shown;
        p.copies.forEach((c) => {
          c.style.strokeDashoffset = String(shown >= p.len ? 0 : p.len + 1 - shown);
          c.style.visibility = shown > 0 ? "" : "hidden";
        });
      });
      if (!tip) return;
      const at = Math.max(0, Math.min(tip.len, cur - tip.from));
      const a = tip.probe.getPointAtLength(Math.max(0, at - 6));
      const b = tip.probe.getPointAtLength(Math.min(tip.len, at + 2));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
      man.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${angle.toFixed(1)}deg) translate(-50%, ${-lead}px)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - last || 16);
      last = now;
      cur += (target - cur) * (1 - Math.exp(-dt / 190));
      if (Math.abs(target - cur) < 0.6) cur = target;
      paint();
      frame = cur === target ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (still()) {
        cur = target;
        return paint();
      }
      if (!frame && cur !== target) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const onScroll = () => {
      aim();
      wake();
    };

    let timer = 0;
    const rebuild = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 80);
    };
    build();
    const ro = new ResizeObserver(rebuild);
    ro.observe(page);
    document.fonts?.ready.then(rebuild);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("so-step", onScroll);
    reduce.addEventListener("change", rebuild);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("so-step", onScroll);
      reduce.removeEventListener("change", rebuild);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <svg ref={svgRef} className="so-line" aria-hidden="true" />
      <div ref={manRef} className="so-man" aria-hidden="true" style={{ display: "none" }} />
    </>
  );
}
