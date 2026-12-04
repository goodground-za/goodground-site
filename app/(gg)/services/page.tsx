import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { ServicesSchema } from "@/components/Schema";
import { Close, Ln, Sec, Shell } from "@/components/so/ui";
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

const ROWS: [string, string, string][] = [
  ["Monthly website plans", "From R950 a month", "/pricing"],
  ["Custom websites", "One fixed price", "/start-project?intent=quote&service=new-website&ref=services"],
  ["Website redesign", "One fixed price", "/services/website-redesign"],
  ["SEO", "Basics in every site", "/services/seo"],
  ["AI visibility", "Free check", "/services/ai-visibility"],
  ["Google Ads", "Month to month", "/services/google-ads"],
  ["Meta Ads", "Month to month", "/services/meta-ads"],
  ["Design", "In every site", "/services/ux-design"],
];

export default function ServicesPage() {
  return (
    <Shell tone="soil" here={path} close={<Close title="Let’s grow/yours." />}>
      <BreadcrumbSchema trail={[{ name: "Services", path }]} />
      <ServicesSchema services={services} />
      <Sec tone="soil" className="so-top so-talk">
        <h1>What we do.</h1>
        <p className="lead">Websites, and everything that gets them found.</p>
        <Ln t="start" x="r" at={300} on="d" />
        <Ln t="start" x="r" at={210} on="m" />
      </Sec>
      <Sec tone="blue" className="l so-rows">
        <Ln x="l" />
        {ROWS.map(([name, note, href], i) => (
          <Fragment key={name}>
            <Link href={href}>
              <strong>{name}</strong>
              <span>{note}</span>
            </Link>
            {i < ROWS.length - 1 ? <Ln x={i % 2 ? "l" : "r"} on="d" /> : null}
          </Fragment>
        ))}
      </Sec>
    </Shell>
  );
}
