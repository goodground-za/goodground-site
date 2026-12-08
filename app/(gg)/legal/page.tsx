import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { LegalDocs } from "@/components/so/LegalDocs";
import { Close, Hero, Page, Sec } from "@/components/v3/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Legal Notice, Privacy Policy & Terms | GoodGround" };
const description =
  "GoodGround’s legal notice, privacy policy and terms: how we handle personal information under POPIA, and the terms that apply to every project.";
const path = "/legal";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

export default function LegalPage() {
  return (
    <Page close={<Close title="Any/questions?" text="Ask us about anything on this page." action={{ label: "Email us", href: `mailto:${site.email}` }} photo={null} />}>
      <BreadcrumbSchema trail={[{ name: "Legal", path }]} />
      <Hero tone="cream" kick="Terms and policies" title="Legal.">
        <nav aria-label="Legal documents" className="v3-legal-nav">
          <a href="#notice">Legal notice</a>
          <a href="#privacy">Privacy policy</a>
          <a href="#terms">Terms</a>
        </nav>
      </Hero>
      <Sec tone="white" className="v3-legal" label="Legal documents in full">
        <LegalDocs />
      </Sec>
    </Page>
  );
}
