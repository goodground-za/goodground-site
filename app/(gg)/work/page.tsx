import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Btn, Card, Close, Lines, Ln, Sec, Shell, type Tone } from "@/components/so/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Our Work | GoodGround Website Development" };
const description = "Websites built by GoodGround, a web design agency in South Africa. Every one opens in your browser, so you can click around.";
const path = "/work";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

const WORK: { tone: Tone; slug: string; src: string; name: string; kind: string; w: number; x: number; y: number; rot: number; side: "l" | "r" | null; at: number }[] = [
  { tone: "canola", slug: "renovation-solutions", src: "/so/renovation.webp", name: "Renovation Solutions", kind: "Client build", w: 1060, x: 79, y: 410, rot: -3.2, side: null, at: 0 },
  { tone: "crop", slug: "point-break-surf", src: "/so/point-break.webp", name: "Point Break Surf Academy", kind: "Concept build", w: 820, x: 526, y: 100, rot: 2.8, side: "l", at: 370 },
  { tone: "blue", slug: "b3tter-bottle", src: "/so/b3tter.webp", name: "B3TTER", kind: "Concept build", w: 780, x: 103, y: 30, rot: -2.9, side: "r", at: 320 },
  { tone: "canola", slug: "sunbird-early-learners", src: "/so/sunbird.webp", name: "Sunbird Early Learners", kind: "Concept build", w: 900, x: 407, y: 38, rot: 2.3, side: "l", at: 360 },
];

const schema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "GoodGround projects",
  numberOfItems: WORK.length,
  itemListElement: WORK.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/work/${p.slug}`, name: p.name })),
};

export default function WorkPage() {
  return (
    <Shell
      tone="canola"
      here={path}
      close={
        <Close
          end={false}
          top={
            <div className="so-open" data-ln="box" data-x="l" data-r="0">
              <h2 className="h110">
                <Lines text="This plot/is open." />
              </h2>
              <Btn href="/start-project">Start my website</Btn>
            </div>
          }
        />
      }
    >
      <BreadcrumbSchema trail={[{ name: "Work", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {WORK.map((p, i) => (
        <Sec tone={p.tone} className={`so-work w${i}`} key={p.slug}>
          {i === 0 ? (
            <>
              <div className="so-work-top">
                <h1>Our work.</h1>
                <p className="lead">Every one opens in your browser. Have a click.</p>
              </div>
              <Ln t="start" x={1000} at={700} on="d" />
              <Ln x="r" at={700} on="d" />
              <Ln t="start" x="l" at={480} on="m" />
            </>
          ) : null}
          <div className="so-cards">
            <Card href={`/work/${p.slug}`} src={p.src} name={p.name} kind={p.kind} w={p.w} x={p.x} y={p.y} rot={p.rot} priority={i === 0} sizes="(min-width: 760px) 74vw, 90vw" />
          </div>
          {p.side ? <Ln x={p.side} at={p.at} on="d" /> : null}
        </Sec>
      ))}
    </Shell>
  );
}
