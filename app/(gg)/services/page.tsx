import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { ServicesSchema } from "@/components/Schema";
import { Close, Hero, Lines, Page, Sec, vars, type Tone } from "@/components/v3/ui";
import { industryPages } from "@/content/industryPages";
import { services } from "@/content/services";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Website Development Services in South Africa | GoodGround" };
const description = "Monthly website plans, custom websites, redesigns, SEO, AI visibility, and Google and Meta ads. One South African team, from R950 a month.";
const path = "/services";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

type Row = [string, string, string];

const GROUPS: { tone: Tone; title: string; rows: Row[] }[] = [
  {
    tone: "white",
    title: "Your/website.",
    rows: [
      ["Monthly website plans", "From R950 a month", "/pricing"],
      ["Custom websites", "One fixed price", "/start-project?intent=quote&service=new-website&ref=services"],
      ["Website redesign", "One fixed price", "/services/website-redesign"],
      ["Design", "In every site", "/services/ux-design"],
    ],
  },
  {
    tone: "lav",
    title: "Getting/found.",
    rows: [
      ["SEO", "Basics in every site", "/services/seo"],
      ["AI visibility", "Free check", "/services/ai-visibility"],
      ["Google Ads", "Month to month", "/services/google-ads"],
      ["Meta Ads", "Month to month", "/services/meta-ads"],
    ],
  },
  {
    tone: "cream",
    title: "Who we/build for.",
    rows: industryPages.map((e): Row => [e.title.replace("&", "and"), "Websites", `/services/${e.slug}`]),
  },
];

const ROW_TONES = ["var(--lime)", "var(--mint)", "var(--peach)", "var(--butter)", "var(--lav-2)"];

export default function ServicesPage() {
  return (
    <Page close={<Close />}>
      <BreadcrumbSchema trail={[{ name: "Services", path }]} />
      <ServicesSchema services={services} />
      <Hero tone="ink" kick="Web design and marketing services" title="What/we do." lead="Websites, and everything that gets them found." />
      {GROUPS.map((g, gi) => (
        <Sec key={g.title} tone={g.tone} label={g.title.replace("/", " ")}>
          <div className="v3-split">
            <Lines text={g.title} className="h-l" />
            <div className="v3-rows list" data-stagger>
              {g.rows.map(([name, note, href], i) => (
                <Link key={href} href={href} style={vars({ "--i": i, "--row": g.tone === "white" ? ROW_TONES[(i + gi) % ROW_TONES.length] : "var(--white)" })}>
                  <span className="col">
                    <strong>{name}</strong>
                    <span>{note}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Sec>
      ))}
    </Page>
  );
}
