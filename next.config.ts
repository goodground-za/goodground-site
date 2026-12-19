import path from "node:path";
import type { NextConfig } from "next";

/**
 * Content-Security-Policy note, because the trade-off here is deliberate.
 *
 * `script-src` allows 'unsafe-inline'. The strict alternative is a per-request
 * nonce, but nonces force every page to render dynamically, which would give up
 * static generation and the 490ms LCP that comes with it. This is a brochure
 * site: it renders no user-submitted content, so the stored-XSS surface that
 * 'unsafe-inline' widens is close to nil. Static delivery is worth more here.
 *
 * googletagmanager.com is required for analytics, which loads only after the
 * visitor accepts cookies. Removing it silently breaks GA — see
 * components/Analytics.tsx.
 */
/**
 * Cloudflare Turnstile (the free AI check form). The challenge needs its own
 * script and frame, so challenges.cloudflare.com is allowed for those, and ONLY
 * when the public site key is set at build time: with no key there is no widget
 * and the policy below is exactly what it was. Nothing else is loosened.
 */
const turnstile = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
const CF = "https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${turnstile ? ` ${CF}` : ""}`,
  ...(turnstile ? [`frame-src 'self' ${CF}`] : []),
  "style-src 'self' 'unsafe-inline'",
  // data: covers the inline SVG grain utility and OG image data URIs.
  "img-src 'self' data: https://images.unsplash.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  // GA beacons post to the first two. Every form posts to this origin
  // (/api/enquiry, /api/onboarding), so no third-party form host is allowed.
  `connect-src 'self' https://www.google-analytics.com https://www.googletagmanager.com${turnstile ? ` ${CF}` : ""}`,
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Redundant alongside frame-ancestors, kept for older browsers.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      /*
       * The ambient hero clip and its poster, cached properly.
       *
       * Files in public/ are served `max-age=0, must-revalidate` by default.
       * That was tolerable while the clip appeared on one page; since
       * 2026-09-12 it is behind every hero, so without this every navigation
       * revalidates 2.6MB over the network before the video can start.
       *
       * A day fresh, then a week of serving the cached copy while a new one is
       * fetched in the background. Deliberately NOT `immutable`: the filename
       * is stable, so an immutable year would mean a replaced clip never
       * reaching anyone who had already visited.
       */
      {
        source: "/home2026/:file(goodground-motion\.mp4|goodground-motion-poster\.jpg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The New Business Offer is closed (content/newBusinessOffer.ts). Temporary.
      { source: "/website-launch", destination: "/pricing", permanent: false },
      // Ad management is quoted privately for now (19 December 2026), so its pages
      // are parked. Temporary redirects: the pages may come back.
      { source: "/services/google-ads", destination: "/services", permanent: false },
      { source: "/services/meta-ads", destination: "/services", permanent: false },
      // Website Care Plans was retired 2026-08-25 and replaced by the Full
      // Service monthly package, which lives on /pricing rather than its own
      // service page — permanent redirect so the old indexed/bookmarked URL
      // still lands somewhere useful instead of 404ing.
      {
        source: "/services/website-care-plans",
        destination: "/pricing#full-service",
        permanent: true,
      },
      // /contact is its own page again, for general questions. Old links that
      // arrive carrying ?plan or ?intent are project enquiries and go to
      // /start-project with the same parameters (Next passes the query string
      // through to the destination). Temporary: the page above is the rule.
      { source: "/contact", has: [{ type: "query", key: "plan" }], destination: "/start-project", permanent: false },
      { source: "/contact", has: [{ type: "query", key: "intent" }], destination: "/start-project", permanent: false },
      // Track C: the free AI check lives on its own page. Next carries the query
      // string (ref, utm) across; the form also does this in the browser as a fallback.
      { source: "/start-project", has: [{ type: "query", key: "intent", value: "ai-check" }], destination: "/services/ai-visibility#book", permanent: false },
      // The old launch intake form was retired with the fixed-term launch offer
      // (2026-11-03). It and its result pages go to the New Business Offer page
      // (permanent: Next answers 308).
      { source: "/launch-offer-intake-form", destination: "/website-launch", permanent: true },
      { source: "/launch-offer-intake-form/:path*", destination: "/website-launch", permanent: true },
      // The New Business Offer form posts to /api/enquiry and lands on /thanks, so the old
      // Website Launch result pages (and the /api/website-launch route, now removed) are retired.
      { source: "/website-launch/enquiry-received", destination: "/thanks?form=new-business-offer", permanent: true },
      { source: "/website-launch/enquiry-problem", destination: "/website-launch", permanent: true },
      // Retired with the December 2026 redesign: we don't build online shops, and
      // the case study described the site this one replaced.
      { source: "/services/retail-and-small-brands", destination: "/services", permanent: true },
      { source: "/work/goodground-site", destination: "/work", permanent: true },
    ];
  },
  async rewrites() {
    return [
      // Team business cards: /joe-business-card is served by app/card/[name]
      // (content/team.ts), along with its contact file and home screen manifest.
      { source: "/:name([a-z0-9]+)-business-card", destination: "/card/:name" },
      { source: "/:name([a-z0-9]+)-business-card/:file(contact\\.vcf|manifest\\.webmanifest)", destination: "/card/:name/:file" },
    ];
  },
  images: {
    // Placeholder photography only — every one of these is replaced by the
    // client's own shoot before launch. See content/images.ts.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    // Default is qualities: [75] — any other `quality` prop on <Image> is
    // silently coerced back to 75. 90 is for case-study lifestyle photography
    // (app/work/[slug]/page.tsx), which visibly double-compresses at 75 on
    // top of an already-compressed WebP source.
    qualities: [75, 90],
  },
  // A package-lock.json further up the GROW - CLAUDE tree makes Turbopack infer
  // the wrong workspace root; pin it to this app.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
