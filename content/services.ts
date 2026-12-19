/**
 * Copy verbatim from the copy deck: §1 Section 3 (short cards, used on the
 * homepage) and §3 (the in-depth Problem / Solution / Outcome, used on the
 * Services page). Do not paraphrase.
 */

import type { PrimaryTrack } from "@/content/funnel";

export type Service = {
  slug: string;
  /** Which conversion track this service leads with (content/funnel.ts). */
  primaryTrack: PrimaryTrack;
  title: string;
  /** One-liner for the homepage cards. */
  description: string;
  /** Flagship leads the homepage bento and the Services page. */
  flagship?: boolean;
  /** Growth services (ads) are tagged distinctly from the build services. */
  growth?: boolean;
  /** Billed monthly rather than as part of a build. Every other service here is
   * either bundled free into a build (includedInEveryBuild) or a one-time
   * paid add-on. */
  monthly?: boolean;

  // Services-page detail.
  subheading: string;
  problem: string;
  solution: string;
  outcome: string;
  /** Only the flagship shows the payment line. */
  paymentLine?: string;
  /** UX & SEO are bundled into every build, not sold standalone. */
  includedInEveryBuild?: boolean;
  cta?: { label: string; href: string };
  /** Points to a dedicated /services/<slug> landing page with more depth (content/servicePages.ts). */
  relatedLink?: { label: string; href: string };
};

export const services: Service[] = [
  {
    slug: "website-development",
    primaryTrack: "custom",
    title: "Website Development",
    description: "Custom-built, fast, and made to grow with your business.",
    flagship: true,
    subheading: "A website that works as hard as you do.",
    problem:
      "Most business websites are built fast and then left alone. They get slow and outdated, and they quietly cost you customers every month they stay that way.",
    solution:
      "We design and build custom websites from the ground up. They’re fast, they work properly on a phone, and they’re structured around how your customers actually make decisions rather than around a generic template.",
    outcome:
      "A website that loads quickly, looks credible on any device, and gives your business a digital front door worth walking through.",
    paymentLine:
      "Pay a 50% deposit and the rest on completion, or spread it across 12 monthly instalments. Your choice.",
    cta: { label: "Start Your Project", href: "/start-project" },
    relatedLink: { label: "Redesigning an existing site instead? See our website redesign service", href: "/services/website-redesign" },
  },
  {
    slug: "ux-design",
    primaryTrack: "custom",
    title: "UX & Design",
    description: "Every page designed around how your customers actually decide.",
    subheading: "Design that’s judged by results, not just looks.",
    problem:
      "A beautiful website that confuses visitors, buries your contact details, or takes six clicks to explain what you do will lose the customer before they act.",
    solution:
      "We map the customer journey before we design a single screen: what a visitor needs to see, and in what order, before they trust you enough to act.",
    outcome:
      "A site people can actually use. Visitors find what they need, and you get more enquiries as a result.",
    includedInEveryBuild: true,
    relatedLink: { label: "Full UX & Design details", href: "/services/ux-design" },
  },
  {
    slug: "seo-foundations",
    primaryTrack: "check",
    title: "SEO Foundations",
    description: "Built to be found, not just built to look nice.",
    subheading: "Search visibility designed in from the start.",
    problem:
      "A gorgeous website nobody can find on Google isn’t an investment. It’s a cost.",
    solution:
      "Every GoodGround site is built on solid technical SEO from day one: fast load times, proper page structure, local SEO for South African search, and content built around how your customers actually search.",
    outcome:
      "A website that starts working in search results from launch, instead of needing a second project six months later to “fix the SEO”.",
    includedInEveryBuild: true,
    relatedLink: { label: "Full SEO details", href: "/services/seo" },
  },
];
