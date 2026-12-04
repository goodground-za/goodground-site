import { localPlans } from "@/content/pricing";

/**
 * The plan cards inside an article. Everything except the page count comes from
 * content/pricing.ts, so an article can never show an old price.
 */
export type PlanCardData = {
  slug: string;
  name: string;
  total: number;
  chips: string[];
  /** The phone card's single meta line. */
  meta: string;
  ticks: string[];
  suits: string;
  dark?: boolean;
  href: string;
  unit?: string;
};

const PAGES: Record<string, string> = { "local-start": "Up to 5 pages", "local-plus": "Up to 10 pages", "local-pro": "Up to 15 pages" };

export const PLAN_CARDS: PlanCardData[] = localPlans.map((p) => ({
  slug: p.slug,
  // The site calls them Start, Plus and Pro.
  name: p.name.replace("Local ", ""),
  total: p.monthly,
  unit: "/mo",
  dark: p.slug === "local-plus",
  href: "/pricing",
  chips: [PAGES[p.slug], p.liveIn],
  meta: `${PAGES[p.slug]} · ${p.liveIn}`,
  ticks: p.highlights.filter((h) => !h.toLowerCase().includes(PAGES[p.slug].toLowerCase())),
  suits: p.bestFor,
}));
