import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Hero, Page, Sec, type Tone } from "@/components/v3/ui";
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

const WORK: { tone: Tone; slug: string; src: string; name: string; kind: string; text: string }[] = [
  { tone: "purple", slug: "renovation-solutions", src: "/so/renovation.webp", name: "Renovation Solutions", kind: "Client build", text: "A renovation contractor in Brackenfell, with five real jobs shown in full." },
  { tone: "navy", slug: "point-break-surf", src: "/so/point-break.webp", name: "Point Break Surf Academy", kind: "Concept build", text: "A surf school in Jeffreys Bay, with an instant lesson quote." },
  { tone: "ink", slug: "b3tter-bottle", src: "/so/b3tter.webp", name: "B3TTER", kind: "Concept build", text: "A product page for an insulated bottle." },
  { tone: "butter", slug: "sunbird-early-learners", src: "/so/sunbird.webp", name: "Sunbird Early Learners", kind: "Concept build", text: "A preschool in Somerset West, with visits booked online." },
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
    <Page close={<Close title="This plot/is open." text="Your business could be the next one on this page. Tell us about it." />}>
      <BreadcrumbSchema trail={[{ name: "Work", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero tone="purple" kick="Web design portfolio" title="Have a look/around." lead="Every one opens in your browser. Have a click." />
      <Sec tone="white" className="tight" label="Projects">
        <ul className="v3-work-grid">
          {WORK.map((p, i) => (
            <li key={p.slug} className={`t-${p.tone} ${i === 0 ? "wide" : ""}`} data-reveal style={{ "--d": `${(i % 2) * 120}ms` } as React.CSSProperties}>
              <Link href={`/work/${p.slug}`}>
                <span className="pic">
                  <Image src={p.src} width={1440} height={900} alt="" priority={i === 0} sizes={i === 0 ? "(min-width: 1312px) 1312px, 92vw" : "(min-width: 900px) 46vw, 92vw"} />
                </span>
                <span className="txt">
                  <span className="kind">{p.kind}</span>
                  <strong>{p.name}</strong>
                  <span className="desc">{p.text}</span>
                </span>
                <span className="go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Sec>
    </Page>
  );
}
