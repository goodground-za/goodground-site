import { execSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { articles } from "@/content/articles";
import { caseStudies } from "@/content/caseStudies";
import { industryPages } from "@/content/industryPages";
import { servicePages } from "@/content/servicePages";
import { site } from "@/content/site";

const buildTime = new Date();

/**
 * Real last-modified date for a source file, from git history, rather than
 * every static route silently claiming "changed today" on every deploy
 * regardless of whether anything actually did (SEO audit 2026-08-16, item
 * 20 — only article dates were real before this). Falls back to build time
 * if git isn't available (e.g. a shallow checkout with no history for that
 * path) so the sitemap never breaks over this.
 */
const seen = new Map<string, Date>();
function lastModifiedFor(relativeFile: string): Date {
  // Many routes share one content file: ask git once per file, not once per route.
  const known = seen.get(relativeFile);
  if (known) return known;
  const date = gitDate(relativeFile);
  seen.set(relativeFile, date);
  return date;
}

function gitDate(relativeFile: string): Date {
  try {
    // Quoted: the route-group folders are named `(gg)`, and an unquoted
    // parenthesis is a shell syntax error, which silently fell back to build time.
    const iso = execSync(`git log -1 --format=%aI -- "${relativeFile}"`, { encoding: "utf-8" }).trim();
    return iso ? new Date(iso) : buildTime;
  } catch {
    return buildTime;
  }
}

/**
 * Dev brief §8. Only routes that actually exist and are indexable go in — a
 * sitemap listing not-yet-built pages would ship broken links, which the brief
 * treats as a launch blocker. Add routes here as their pages land.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number; file: string }[] = [
    { path: "", priority: 1, file: "app/page.tsx" },
    { path: "/pricing", priority: 0.95, file: "app/(gg)/pricing/page.tsx" },
    // The New Business Offer (same URL as the retired Website Launch promotion).
    // Its two confirmation routes are deliberately absent: both are noindex
    // transactional endpoints. /launch-offer-intake-form was retired and 308s here.
    { path: "/website-launch", priority: 0.9, file: "content/websiteLaunch.ts" },
    { path: "/services", priority: 0.9, file: "app/(gg)/services/page.tsx" },
    ...servicePages.filter(({ slug }) => slug !== "google-ads" && slug !== "meta-ads").map(({ slug }) => ({ path: `/services/${slug}`, priority: 0.8, file: "content/servicePages.ts" })),
    // AI visibility check and monthly report (v2). A service page under /services, not in servicePages.
    { path: "/services/ai-visibility", priority: 0.85, file: "content/aiVisibility.ts" },
    ...industryPages.map(({ slug }) => ({ path: `/services/${slug}`, priority: 0.75, file: "content/industryPages.ts" })),
    { path: "/start-project", priority: 0.8, file: "app/(gg)/start-project/page.tsx" },
    { path: "/about", priority: 0.8, file: "app/(gg)/about/page.tsx" },
    { path: "/process", priority: 0.8, file: "app/(gg)/process/page.tsx" },
    { path: "/contact", priority: 0.8, file: "app/(gg)/contact/page.tsx" },
    { path: "/faq", priority: 0.7, file: "app/(gg)/faq/page.tsx" },
    { path: "/insights", priority: 0.7, file: "app/(gg)/insights/page.tsx" },
    { path: "/work", priority: 0.6, file: "app/(gg)/work/page.tsx" },
    { path: "/legal", priority: 0.3, file: "app/(gg)/legal/page.tsx" },
  ];

  const pages: MetadataRoute.Sitemap = routes.map(({ path, priority, file }) => ({
    url: `${site.url}${path}`,
    lastModified: lastModifiedFor(file),
    changeFrequency: "monthly",
    priority,
  }));

  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${site.url}/insights/${a.slug}`,
    lastModified: new Date(a.date),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  // Case study detail pages. /work only lists them, so without this the
  // studies themselves were absent from the sitemap entirely.
  const caseStudyPages: MetadataRoute.Sitemap = caseStudies.map((c) => ({
    url: `${site.url}/work/${c.slug}`,
    lastModified: lastModifiedFor("content/caseStudies.ts"),
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...pages, ...articlePages, ...caseStudyPages];
}
