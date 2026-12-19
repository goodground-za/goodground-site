/**
 * Real, client-confirmed pricing. Feature lines are verbatim from the
 * "GoodGround Website Design Packages" document — do not invent or round
 * anything here; a wrong figure on this page is worse than a missing one.
 *
 * Package prices increased 2026-09-17 (Micro 8500 -> 12000, Launch 15000 ->
 * 21000, Grow 23000 -> 32000, Scale 32000 -> 45000) and at the same time
 * became *starting* prices rather than fixed totals: every card now reads
 * "From R...", and projectScopeNote below states plainly that the real
 * number comes from the quote. The price is still fixed once quoted and
 * accepted — that promise is unchanged, it just gets made in the quote
 * rather than on the card.
 *
 * Two payment options apply to every total on this page (confirmed
 * 2026-08-11, replacing the site's earlier single "12 equal monthly
 * payments" promise):
 *   - deposit: 50% to secure the project, 50% on completion, before handover.
 *   - instalments: 12 equal monthly instalments — the first is paid upfront
 *     to secure the booking, the remaining 11 become payable once the
 *     project is completed (not spread across the build).
 * Cancelling partway through either option follows the site's existing rule:
 * the outstanding balance of the agreed price becomes payable — this is not
 * a refund policy, it's the same "fixed price, just spread out" logic as
 * before.
 */

import { formatRand } from "@/components/gg/format";
import { newBusinessOffer as newBusiness } from "@/content/newBusinessOffer";

/**
 * When the figures on this page were last confirmed. Shown as "Prices correct as
 * of {date}" under the plan cards in Insights articles, which read the prices
 * from this file and so can never show an old number; this is the date to update
 * with them.
 */
export const pricesAsOf = "4 November 2026";

export const DEPOSIT_PERCENT = 0.5;
export const depositFor = (total: number) => Math.round(total * DEPOSIT_PERCENT);
export const balanceFor = (total: number) => total - depositFor(total);

export const INSTALMENT_MONTHS = 12;
export const monthlyInstalmentFor = (total: number) => Math.round(total / INSTALMENT_MONTHS);

export type Package = {
  slug: string;
  name: string;
  total: number;
  pitch: string;
  features: string[];
  bestFor: string;
  timeline: string;
};

export const packages: Package[] = [
  {
    slug: "micro",
    name: "Micro",
    total: 12000,
    pitch: "A sharp, single-page site for when you just need a strong first impression.",
    features: [
      "1 page (single-page/landing site with distinct scroll sections)",
      "Fully custom-coded, mobile-responsive design",
      "Custom micro-interactions (hover states, scroll-triggered reveals)",
      "Contact section with working form",
      "Basic on-page SEO",
      "1 round of revisions",
    ],
    bestFor: "Solo freelancers, personal brands, pop-ups, events, or a “coming soon”/holding page.",
    timeline: "~1 week",
  },
  {
    slug: "launch",
    name: "Launch",
    total: 21000,
    pitch: "A clean, professional website to get you online fast.",
    features: [
      "Up to 5 pages (e.g. Home, About, Services, Contact, one extra)",
      "Fully custom-coded, mobile-responsive design",
      "Contact form with email notifications",
      "Basic on-page SEO (titles, meta descriptions, headings)",
      "Social media links integration",
      "1 round of revisions",
    ],
    bestFor: "New businesses or solo founders who need a credible online presence without the extras.",
    timeline: "~2 weeks",
  },
  {
    slug: "grow",
    name: "Grow",
    total: 32000,
    pitch: "A fully custom-coded site with the interactive touches that make you stand out.",
    features: [
      "Up to 10 pages, including a Blog/News section",
      "Fully custom-coded design (unique to your brand, no templates)",
      "Custom interactive elements (animations, scroll effects, image galleries, etc.)",
      "Custom enquiry/contact forms with conditional logic",
      "Third-party integrations (e.g. Google Maps, calendar booking widgets, WhatsApp chat)",
      "SEO setup including Google Analytics & Search Console",
      "2 rounds of revisions",
    ],
    bestFor: "Small businesses ready to actively market online and stand out from template-built competitors.",
    timeline: "~3–4 weeks",
  },
  {
    slug: "scale",
    name: "Scale",
    total: 45000,
    pitch: "A fully custom platform built to be the hub of your business online.",
    features: [
      "Up to 15+ pages, fully custom-coded design and layout",
      "Advanced custom functionality (multi-step forms, dynamic content, custom calculators/tools, API integrations)",
      "Advanced interactive design (animations, micro-interactions, custom illustrations/graphics)",
      "Advanced SEO + site speed optimisation",
      "Copywriting guidance/support for key pages",
      "3 rounds of revisions",
      "1-hour training/handover session so you can manage content updates yourself",
    ],
    bestFor:
      "Startups and established small businesses that need their website to be a real sales/operations tool, not just a brochure.",
    timeline: "~4–6 weeks, priority scheduling",
  },
];

/**
 * Sits directly under the four package cards, so the "From R..." figures are
 * qualified in the same eyeful rather than three sections later. Deliberately
 * does not repeat the payment-options copy already above and below it — its
 * one job is: these numbers are a starting point, the quote is the real
 * number, and the quote is still fixed.
 */
export const projectScopeNote = {
  eyebrow: "Every project is different",
  heading: "These are starting prices, not quotes.",
  body: [
    "The four prices above are where each package starts. A five-page site for a plumber and a five-page site for a law firm rarely take the same amount of work, so we look at what your project actually involves before we put a number on it.",
    "Tell us what you need and we’ll come back with a price, usually within a day or two. Once you accept it, that’s the price. Nothing gets added to the invoice at the end.",
  ],
};

/* ---------------------------------------------------------------- v2: monthly */

/**
 * The monthly Local plans (v2 funnel, 2026-11-04; prices set 2026-11-05). No VAT is added to these prices (not VAT
 * registered). Monthly only. Since 2026-11-04 (owner decision) every plan is a 12-MONTH plan:
 * a deposit of one month's fee starts the build, and nothing is built before it is paid. `highlights` are the three lines the /start-project
 * plan cards show; `inclusions` is the full card list.
 *
 * No page types a price by hand: every Local plan price on the site reads this
 * collection (and `addOns`, `offers`) through formatRand.
 */
/**
 * How long the build takes, for all three plans. The clock starts once the deposit is paid and
 * the onboarding brief is in. The one string every page, form and email reads.
 */
export const buildTime = "10 to 15 working days";

/** A monthly plan runs for this many months (owner decision 2026-11-04). */
export const PLAN_TERM_MONTHS = 12;
/** The words every trigger for the plan-term dialog uses (components/gg/shared/PlanTermModal.tsx). */
export const PLAN_TERM_LABEL = "12-month plan";

/** The deposit that starts a plan's build: one month's fee. */
export const planDepositFor = (plan: Pick<LocalPlan, "monthly">) => plan.monthly;

/** A plan's full price: 12 months of its fee. Paid once off (50% deposit secures the slot) or monthly through PayFast, the total is the same (owner decisions 2026-12-08). */
export const planTotal = (monthly: number) => monthly * PLAN_TERM_MONTHS;

export type LocalPlanSlug = "local-start" | "local-plus" | "local-pro";

export type LocalPlan = {
  slug: LocalPlanSlug;
  name: string;
  /** Monthly price, rand, no VAT added. */
  monthly: number;
  tagline: string;
  /** One line for the Home plan rows. */
  oneLine: string;
  /** Three lines for the /start-project plan card. */
  highlights: [string, string, string];
  inclusions: string[];
  /** The first inclusion is "Everything in {previous}, plus:" and is styled as a lead-in. */
  extendsPrevious?: boolean;
  bestFor: string;
  /** "Built in 10 to 15 working days": counted from when the deposit is paid and the onboarding brief is in. */
  liveIn: string;
  /** Card badge, if any. */
  badge?: string;
};

export const localPlans: LocalPlan[] = [
  {
    slug: "local-start",
    name: "Local Start",
    monthly: 950,
    tagline: "A proper website and Google profile, so customers can find you and trust you.",
    oneLine: "5 pages and your Google profile",
    highlights: ["Website up to 5 pages", "Hosting set up in your name", "Google Business Profile set up"],
    inclusions: [
      "Website up to 5 pages, built fast and polished by hand",
      ".co.za domain and hosting set up in your own name (hosting paid to the host)",
      "WhatsApp button and POPIA notices",
      "Google Business Profile set up, with help getting it verified",
      "Quarterly AI visibility snapshot",
      "1 change request a month",
    ],
    bestFor: "Trades and solo businesses that need to look credible and be found",
    liveIn: `Built in ${buildTime}`,
    badge: "New business offer",
  },
  {
    slug: "local-plus",
    name: "Local Plus",
    monthly: 1750,
    tagline: "Your site, Google profile and AI visibility, looked after every month.",
    oneLine: "10 pages and a monthly AI report",
    highlights: ["Up to 10 pages, one per service in your town", "Monthly Google profile updates", "Monthly AI Visibility Report"],
    inclusions: [
      "Everything in Local Start, plus:",
      "Payment link on your site",
      "Up to 10 pages, incl. a page per service in your town",
      "Monthly Google profile updates and 2 posts",
      "Review-request QR code and WhatsApp link",
      "Monthly AI Visibility Report",
      "3 change requests a month",
    ],
    extendsPrevious: true,
    bestFor: "Local businesses competing for “near me” searches and AI recommendations",
    liveIn: `Built in ${buildTime}`,
    badge: "Most popular",
  },
  {
    slug: "local-pro",
    name: "Local Pro",
    monthly: 2750,
    tagline: "Everything handled, with more pages, weekly posts and the Fix Pack included.",
    oneLine: "15 pages, weekly posts, Fix Pack",
    highlights: ["Up to 15 pages, a new page every quarter", "Weekly Google posts and review-reply drafts", "AI Visibility Fix Pack included"],
    inclusions: [
      "Everything in Local Plus, plus:",
      "Up to 15 pages, with a new page every quarter",
      "Weekly Google posts and review-reply drafts",
      "AI report from 3 locations, with a competitor table",
      "AI Visibility Fix Pack included",
      "6 change requests a month",
    ],
    extendsPrevious: true,
    bestFor: "Busy or multi-location businesses in competitive trades",
    liveIn: `Built in ${buildTime}`,
  },
];

export const localPlanBySlug = (slug: string) => localPlans.find((p) => p.slug === slug);

/** Cheapest monthly plan: "Monthly plans from R950" everywhere reads this. */
export const localFromMonthly = localPlans[0].monthly;

/** Promise row under the plan cards. */
export const localPromises = [
  "A deposit of one month’s fee starts your build",
  `Built in ${buildTime}`,
  PLAN_TERM_LABEL,
  "Your domain is registered in your name",
];

export type AddOn = {
  id: "fix-pack" | "visibility-watch" | "business-email";
  name: string;
  /** Rand. */
  price: number;
  /** "once-off", "/mo", "/mo per mailbox". */
  unit: string;
  /** Discounted price on Local Plus, where there is one. */
  priceOnPlus?: number;
  /** Included free in this plan. */
  includedIn?: LocalPlanSlug;
  description: string;
};

export const addOns: AddOn[] = [
  {
    id: "fix-pack",
    name: "AI Visibility Fix Pack",
    price: 2950,
    unit: "once-off",
    priceOnPlus: 1450,
    includedIn: "local-pro",
    description: `We fix the signals AI engines read: Google profile, service pages, structured data and listings. ${formatRand(1450)} on Local Plus, included in Local Pro.`,
  },
  {
    id: "visibility-watch",
    name: "Visibility Watch",
    price: 199,
    unit: "/mo",
    description: "The monthly AI Visibility Report on its own, for sites we’ve already built for you.",
  },
  {
    id: "business-email",
    name: "Business email",
    price: 49,
    unit: "/mo per mailbox",
    description: "Free forwarding to your existing inbox, or a proper mailbox. Google Workspace or Microsoft 365 on request.",
  },
];

/** The promotions. The data lives in content/newBusinessOffer.ts. */
export const offers = { newBusiness } as const;

/**
 * Prices for the extras a custom build can add later (the /process page quotes
 * them). Only these two of the old extras list are still sold by name.
 */
export const customExtras = {
  /** One more round of revisions, rand. */
  extraRound: 1500,
  /** Rush delivery, cuts about a week, rand. */
  rush: 3500,
} as const;

