import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { LegalDocs } from "@/components/so/LegalDocs";
import { Close, Ln, Sec, Shell } from "@/components/so/ui";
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
    <Shell tone="crop" close={<Close title="Any questions?" action={{ label: "Email us", href: `mailto:${site.email}` }} />}>
      <BreadcrumbSchema trail={[{ name: "Legal", path }]} />
      <Sec tone="crop" className="so-top so-legal-top">
        <h1>Legal.</h1>
        <nav aria-label="Legal documents">
          <a href="#notice">Legal notice</a>
          <a href="#privacy">Privacy policy</a>
          <a href="#terms">Terms</a>
        </nav>
      </Sec>
      <Sec tone="white" className="l so-legal">
        <Ln t="start" x="l" />
        <LegalDocs />
        <Ln x="r" on="d" />
      </Sec>
    </Shell>
  );
}
