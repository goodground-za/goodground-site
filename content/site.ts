/**
 * Single source of truth for NAP, routes and social links.
 * Fields marked TODO are unconfirmed — see the copy deck §0. Do not invent
 * values: these feed LocalBusiness schema, where a wrong number is worse than
 * an absent one.
 */

export const site = {
  name: "GoodGround",
  // Registered entity, confirmed by the founder 2026-07-23. GoodGround no
  // longer operates under The Trail Tribe — it's its own registered company.
  legalName: "GoodGround (Pty) Ltd",
  registrationNumber: "2024/641034/07",
  vatRegistered: false, // not VAT registered — no VAT is added to displayed prices
  tagline: "Growth starts here.",
  // Canonical host is www: Vercel serves www and 308-redirects the apex, so
  // this must match or every sitemap URL and canonical tag points at a
  // redirect. Confirmed against the live site 2026-07-20.
  url: "https://www.goodground.co.za",
  foundingDate: "2026",
  address: {
    locality: "George",
    area: "Garden Route",
    region: "Western Cape",
    country: "ZA",
  },
  areaServed: "South Africa",
  /**
   * Stays `null` ON PURPOSE, even though a number now exists (see `whatsapp`
   * below). This field is the *displayable* phone number: `Footer.tsx` renders
   * a `tel:` link whenever it's truthy. Setting it would print the digits as
   * text on every page, which is exactly what the owner asked to avoid, and
   * exactly what number-harvesting bots scrape. Leave it null.
   */
  phone: null as string | null,
  /**
   * Confirmed by the owner 2026-08-13. Deliberately reachable only as a
   * click-to-chat link, never rendered as digits: `/contact` shows a
   * "WhatsApp" button and nothing else, and `e164` feeds `telephone` in the
   * LocalBusiness schema so Google can match the site against the Google
   * Business Profile (NAP consistency is a real local-ranking factor).
   * Email is, and should stay, the primary channel everywhere.
   */
  whatsapp: {
    e164: "+27670104988",
    link: "https://wa.me/27670104988",
  },
  // Taken from the client's own footer artwork.
  email: "hello@goodground.co.za",
  // Confirmed by the founder 2026-07-25.
  socials: [
    { platform: "facebook", name: "Facebook", href: "https://www.facebook.com/share/14jTaX4tHhU/" },
    { platform: "instagram", name: "Instagram", href: "https://www.instagram.com/goodground.company" },
    // Company page created 2026-12-10 (the bare /company/goodground slug belongs to an unrelated NZ business).
    { platform: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/company/goodground-za" },
  ] as { platform: "facebook" | "instagram" | "linkedin"; name: string; href: string }[],
} as const;

/**
 * The free AI visibility check: settings that change without a deploy once
 * Upstash Redis is connected (lib/liveCounters.ts), typed fallbacks otherwise.
 * `monthlyBudget` is the number of free checks the team runs a month. `used` is
 * the fallback for this month's count. The offer spaces live in
 * content/newBusinessOffer.ts.
 */
export const freeCheck = {
  monthlyBudget: 40,
  used: 0,
  /** A business gets one free check per this many days. */
  repeatDays: 30,
} as const;

/**
 * Towns offered in the town field (a datalist: free text is still allowed).
 * Major South African cities first (we work nationwide), then the Garden
 * Route towns near our studio. Trim or extend it as needed.
 */
export const suggestedTowns = [
  "Johannesburg",
  "Pretoria",
  "Cape Town",
  "Durban",
  "Gqeberha",
  "Bloemfontein",
  "East London",
  "Polokwane",
  "Mbombela",
  "Kimberley",
  "Rustenburg",
  "Pietermaritzburg",
  "Stellenbosch",
  "George",
  "Wilderness",
  "Mossel Bay",
  "Knysna",
  "Oudtshoorn",
  "Plettenberg Bay",
  "Sedgefield",
  "Hartenbos",
  "Great Brak River",
  "Herolds Bay",
  "Riversdale",
  "Albertinia",
  "Stilbaai",
  "Heidelberg",
] as const;

// "Craft", not "Work": the destination is one honestly-labelled concept
// build plus the studio's own site, not a portfolio of client projects.
// "Work" in primary nav promises a portfolio it can't yet deliver — see the
// /work page-type note for the full reasoning. Revisit once real client
// case studies land here in volume.
export const navLinks = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/work" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

/** The comp's footer adds Home to the nav set. */
export const footerLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Projects", href: "/work" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export const legalLinks = [
  { label: "FAQ", href: "/faq" },
  // Both of these point into the single /legal page, matching the source content.
  { label: "Privacy Policy", href: "/legal#privacy" },
  { label: "Terms", href: "/legal#terms" },
];
