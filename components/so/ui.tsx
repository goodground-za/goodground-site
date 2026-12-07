import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { site } from "@/content/site";
import { Btn } from "./Btn";
import { CookieLink } from "./CookieLink";
import { soFonts } from "./fonts";
import { Line } from "./Line";
import { industryLinks, mainLinks, serviceLinks } from "./links";
import { Menu } from "./Menu";
import "./so.css";

export { Btn };

export type Tone = "soil" | "blue" | "canola" | "crop" | "ink" | "white";

/** Sets `--x` style numbers for CSS to turn into fluid sizes. */
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Breaks a heading where the design breaks it, on desktop only. A closing full stop gets its own span, so a labelled section can colour it. */
export function Lines({ text }: { text: string }) {
  const parts = text.split("/");
  return parts.map((part, i) => {
    const dot = i === parts.length - 1 && part.endsWith(".");
    return (
      <span key={i}>
        {i ? (
          <>
            {" "}
            <br className="d" />
          </>
        ) : null}
        {dot ? part.slice(0, -1) : part}
        {dot ? <span className="dot">.</span> : null}
      </span>
    );
  });
}

/** The small numbered label above a section heading, e.g. "01 How it works". */
export function Kick({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="so-kick">
      <span>{n}</span>
      <i aria-hidden="true" />
      {children}
    </p>
  );
}

/** A marker for the line. `on` limits it to desktop ("d") or phones ("m"). */
export function Ln({ t = "to", x, on, at, d, w, join, r }: { t?: string; x?: string | number; on?: "d" | "m"; at?: number; d?: string; w?: number; join?: string; r?: number }) {
  return (
    <i
      aria-hidden="true"
      className={`so-ln ${at === undefined ? "flow" : ""} ${on ?? ""}`}
      data-ln={t}
      data-x={x}
      data-d={d}
      data-w={w}
      data-join={join}
      data-r={r}
      style={at === undefined ? undefined : vars({ "--at": at })}
    />
  );
}

function Header({ tone, home, here }: { tone: Tone; home?: boolean; here?: string }) {
  return (
    <header className={`so-header ${tone === "canola" ? "dark" : ""}`}>
      {home ? <span /> : <Link href="/" className="so-logo" aria-label="GoodGround, home" />}
      <nav aria-label="Main" className="d">
        {mainLinks.slice(0, 3).map((l) => (
          <Link key={l.href} href={l.href} aria-current={here === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        <Btn href="/start-project" tone={tone === "canola" ? "blue" : "white"}>
          Start my website
        </Btn>
      </nav>
      <Menu />
    </header>
  );
}

const FOOTER = [
  { title: "GoodGround", links: [...mainLinks, { label: "FAQ", href: "/faq" }] },
  { title: "Services", links: serviceLinks },
  { title: "Websites for", links: industryLinks },
  { title: "Follow us", links: [...site.socials].reverse().map((s) => ({ label: s.name, href: s.href })) },
];

function Footer() {
  return (
    <footer className="so-footer ink">
      <nav aria-label="Footer">
        {FOOTER.map((col) => (
          <div key={col.title}>
            <p>{col.title}</p>
            <ul aria-label={col.title}>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="base">
        <a className="mail" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <Link href="/legal">Legal</Link>
        <CookieLink />
      </div>
    </footer>
  );
}

/** The logo, painted on the soil. Decorative: the name is already in the page. */
export function PaintedLogo({ first }: { first?: boolean }) {
  return (
    <div className={`so-painted ${first ? "first" : ""}`} aria-hidden="true">
      <div />
    </div>
  );
}

/** The soil at the foot of every page: last invitation, painted logo, footer. */
export function Close({
  title,
  action = { label: "Start my website", href: "/start-project" },
  extra,
  top,
  end = true,
}: {
  title?: string;
  action?: { label: string; href: string };
  extra?: ReactNode;
  top?: ReactNode;
  end?: boolean;
}) {
  return (
    <section className={`so-close soil ${title || top ? "" : "bare"} ${title && end ? "l" : ""}`} aria-label={title ? undefined : "More"}>
      <div className="in">
        {top}
        {end ? (
          <div className="so-close__end">
            <Ln t="end" />
          </div>
        ) : null}
        {title ? (
          <>
            <h2 className="h110">
              <Lines text={title} />
            </h2>
            <div className="so-close__go">
              <Btn href={action.href}>{action.label}</Btn>
              {extra}
            </div>
          </>
        ) : null}
      </div>
      <PaintedLogo />
      <Footer />
    </section>
  );
}

export function Shell({ tone, home, here, children, close }: { tone: Tone; home?: boolean; here?: string; children: ReactNode; close: ReactNode }) {
  return (
    <div className={`so ${soFonts}`}>
      <div className="so-page">
        <a className="so-skip" href="#main">
          Skip to content
        </a>
        <Header tone={tone} home={home} here={here} />
        <main id="main">{children}</main>
        {close}
        <Line />
      </div>
    </div>
  );
}

export function Sec({ tone, className = "", children, id }: { tone: Tone; className?: string; children: ReactNode; id?: string }) {
  return (
    <section className={`${tone} ${className}`} id={id}>
      <div className="in">{children}</div>
    </section>
  );
}

const PLOTS = [
  { slug: "start", name: "Start", price: "R950", pages: 5, rows: ["Google profile set up", "1 change a month"] },
  { slug: "plus", name: "Plus", price: "R1 750", pages: 10, rows: ["Google profile updated monthly", "AI visibility report", "3 changes a month"] },
  { slug: "pro", name: "Pro", price: "R2 750", pages: 15, rows: ["Weekly Google posts", "AI Visibility Fix Pack included", "6 changes a month"] },
];

/** The three plans, as plots of land. Each small box is a page you get. */
export function Plots({ as: H = "h2", kick }: { as?: "h1" | "h2"; kick?: string }) {
  const Name = H === "h1" ? "h2" : "h3";
  const title = (
    <H className="h104">
      <Lines text="Pick your plot." />
    </H>
  );
  return (
    <>
      <div className="so-plots__head">
        {kick ? (
          <div>
            <Kick n={kick}>Plans</Kick>
            {title}
          </div>
        ) : (
          title
        )}
        <p>12-month plans. One month’s fee starts your build.</p>
      </div>
      <Ln t="end" />
      <ul className="so-plots">
        {PLOTS.map((p) => (
          <li key={p.slug} className={p.slug}>
            <div className="pages" aria-hidden="true">
              {Array.from({ length: p.pages }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <Name className="name">{p.name}</Name>
            <p className="price">
              <strong>{p.price}</strong> <span>a month</span>
            </p>
            <ul>
              <li>Up to {p.pages} pages</li>
              {p.rows.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <Btn href={`/start-project?plan=local-${p.slug}`}>Choose {p.name}</Btn>
            <Link href={`/pricing#${p.slug}`} className="so-link">
              What’s in {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <p className="so-plots__foot">
        <Link href="/start-project?intent=quote&service=new-website" className="so-link">
          Need something custom? Ask for a fixed quote
        </Link>
      </p>
    </>
  );
}

export function Quote({ short, size = 64 }: { short?: boolean; size?: number }) {
  return (
    <figure className="so-quote" style={vars({ "--fs": size })}>
      <blockquote>
        {short ? "“…we always knew where the project stood.”" : "“Communication was excellent, everything was clearly explained, and we always knew where the project stood.”"}
      </blockquote>
      <figcaption>Roam Local, Google review</figcaption>
    </figure>
  );
}

export function Faq({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="so-faq">
      <h2>
        <Lines text={title} />
      </h2>
      <dl>
        {items.map(([q, a]) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A project, tilted, as a photo someone left on the page. */
export function Card({ href, src, name, kind, w, x, y, rot, sizes, priority }: { href: string; src: string; name: string; kind: string; w: number; x: number; y: number; rot: number; sizes?: string; priority?: boolean }) {
  return (
    <Link href={href} className="so-card" style={vars({ "--w": w, "--cx": x, "--cy": y, "--rot": `${rot}deg` })}>
      <Image src={src} width={1440} height={900} alt="" sizes={sizes ?? "(min-width: 760px) 60vw, 90vw"} priority={priority} />
      <span>
        <b>{name}</b>
        <span>{kind}</span>
      </span>
    </Link>
  );
}

/** A tilted picture with a white edge. */
export function Photo({ src, w, h, width, rot, alt = "", priority, className = "" }: { src: string; w: number; h: number; width: number; rot: number; alt?: string; priority?: boolean; className?: string }) {
  return (
    <Image
      src={src}
      width={w}
      height={h}
      alt={alt}
      priority={priority}
      sizes="(min-width: 760px) 80vw, 92vw"
      className={`so-photo ${className}`}
      style={vars({ "--w": width, "--rot": `${rot}deg` })}
    />
  );
}
