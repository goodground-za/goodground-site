import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { testimonials } from "@/content/testimonials";
import { v3Fonts } from "./fonts";
import { Footer } from "./Footer";
import { Motion } from "./Motion";
import { Nav } from "./Nav";

import "./v3.css";

export type Tone = "ink" | "forest" | "lav" | "mint" | "peach" | "butter" | "navy" | "white" | "cream" | "purple" | "brown" | "orange";

export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Each line of a heading rises out of its own mask. "/" marks a line break. */
export function Lines({ text, as: H = "h2", className = "", id, pre }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string; id?: string; pre?: ReactNode }) {
  const lines = text.split("/");
  return (
    <H className={`v3-lines ${className}`} id={id}>
      {pre}
      {lines.map((l, i) => (
        <span key={l + i} className="m">
          <span style={vars({ "--i": i })}>{l}</span>
          {i < lines.length - 1 ? " " : null}
        </span>
      ))}
    </H>
  );
}

/**
 * The small line above a page title. It sits inside the h1, so the heading
 * search engines read says what the page is about ("SEO services for small
 * businesses"), not just the slogan under it.
 */
export function TopKick({ text }: { text: string }) {
  return (
    <span className="kick" data-reveal>
      {text}
      <span className="sr">: </span>
    </span>
  );
}

/** Every V3 page: skip link, nav, motion, the page, the closing panel, the footer. */
export function Page({ children, close, home }: { children: ReactNode; close?: ReactNode; home?: boolean }) {
  return (
    <div className={`v3 ${v3Fonts}`}>
      <a className="v3-skip" href="#main">
        Skip to content
      </a>
      <Motion />
      <Nav home={home} />
      <main id="main">
        {children}
        {close === undefined ? <Close /> : close}
      </main>
      <Footer />
    </div>
  );
}

/** The top of an inner page. A photo, if given, sits in a rounded frame on the right. */
export function Hero({
  tone = "ink",
  kick,
  title,
  lead,
  children,
  photo,
  className = "",
}: {
  tone?: Tone;
  kick?: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  photo?: { src: string; alt: string; w?: number; h?: number };
  className?: string;
}) {
  return (
    <section className={`v3-top t-${tone} ${photo ? "has-photo" : ""} ${className}`}>
      <div className="in">
        <div className="copy">
          <Lines as="h1" text={title} pre={kick ? <TopKick text={kick} /> : null} />
          {lead ? (
            <div className="lead" data-reveal style={vars({ "--d": "300ms" })}>
              {typeof lead === "string" ? <p>{lead}</p> : lead}
            </div>
          ) : null}
          {children ? (
            <div className="go" data-reveal style={vars({ "--d": "420ms" })}>
              {children}
            </div>
          ) : null}
        </div>
        {photo ? (
          <div className="photo">
            <Image src={photo.src} alt={photo.alt} width={photo.w ?? 1536} height={photo.h ?? 2048} priority sizes="(min-width: 1024px) 38vw, 92vw" />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** A plain section in one of the palette tones. */
export function Sec({ tone = "white", className = "", id, children, label }: { tone?: Tone; className?: string; id?: string; children: ReactNode; label?: string }) {
  return (
    <section className={`v3-sec t-${tone} ${className}`} id={id} aria-label={label}>
      <div className="in">{children}</div>
    </section>
  );
}

/** The last invitation on every page: a peach panel with a photo. */
export function Close({
  title = "Let’s grow/yours.",
  text = "Tell us about your business. We’ll reply within 1 to 2 business days with what we’d build and what it costs.",
  action = { label: "Start my website", href: "/start-project" },
  extra,
  photo = { src: "/v3/cta-designer-studio.webp", alt: "A designer holding an open laptop in a studio, in front of a wall of website layouts and colour swatches" },
}: {
  title?: string;
  text?: string;
  action?: { label: string; href: string };
  extra?: ReactNode;
  photo?: { src: string; alt: string } | null;
}) {
  return (
    <section className="v3-close" data-scrub>
      <div className="in">
        <div className={`panel ${photo ? "" : "solo"}`}>
          <div className="copy">
            <Lines text={title} />
            <p data-reveal>{text}</p>
            <div className="go" data-reveal>
              <Link className="v3-btn forest" href={action.href}>
                {action.label}
              </Link>
              {extra}
            </div>
          </div>
          {photo ? (
            <>
              <svg className="ribbon" viewBox="0 0 700 520" aria-hidden="true" focusable="false">
                <path pathLength={1} d="M20 120 C 160 20 300 40 420 70 C 560 105 640 60 690 30 M690 300 C 600 420 520 500 380 500" />
              </svg>
              <div className="photo">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 34vw, 70vw" />
              </div>
            </>
          ) : null}
          <span className="g" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/** Questions that open one at a time. */
export function Faq({ title = "Got questions?", items, more = true, id }: { title?: string; items: [string, ReactNode][]; more?: boolean; id?: string }) {
  return (
    <section className="v3-faq" id={id}>
      <div className="in">
        <Lines text={title} />
        <div className="list">
          {items.map(([q, a], i) => (
            <details key={q} open={i === 0} name={`faq-${id ?? title}`}>
              <summary>
                {q}
                <i aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
          {more ? (
            <Link className="v3-link forest" href="/faq">
              All questions
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** The Roam Local Google review, verbatim, linked to the listing. */
export function Review({ line = "pull" }: { line?: "pull" | "comms" }) {
  const r = testimonials[0];
  const text = line === "pull" ? r.pullQuote : r.excerpt[1];
  return (
    <section className="v3-said">
      <div className="in">
        <figure className="panel" data-reveal>
          <p className="stars" role="img" aria-label="Five stars">
            {[0, 1, 2, 3, 4].map((s) => (
              <span key={s} aria-hidden="true" style={vars({ "--i": s })}>
                ★
              </span>
            ))}
          </p>
          <div>
            <p className="h">What clients say</p>
            <blockquote>
              <p>“{text}”</p>
            </blockquote>
            <figcaption>
              <span className="av" aria-hidden="true">
                RL
              </span>
              <span>
                <strong>{r.author}</strong>
                <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Google review<span className="sr"> (opens in a new tab)</span>
                </a>
              </span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}

/** Small uppercase label above a heading. */
export function Kick({ children }: { children: ReactNode }) {
  return <p className="v3-kick">{children}</p>;
}
