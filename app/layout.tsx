import type { Metadata, Viewport } from "next";
import { Analytics } from "@/components/Analytics";
import { soFonts } from "@/components/so/fonts";
import { site } from "@/content/site";
import "./globals.css";

/**
 * Runs before first paint (redesign motion note 12:150):
 *  - `js` on <html>: every hidden reveal start state is scoped to it, so with
 *    JavaScript off the page is simply complete.
 *  - `data-motion="off"` from the stored "Pause motion" choice, so an inner
 *    page never plays motion the visitor already switched off on the home hero.
 */
const headScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(localStorage.getItem('gg-motion')==='off')d.dataset.motion='off'}catch(e){}})()`;

// Browser bar colour: the soil, as in app/manifest.ts.
export const viewport: Viewport = {
  themeColor: "#005236",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Web Design & Website Development in South Africa | GoodGround",
    template: "%s | GoodGround",
  },
  description:
    "AI-assisted web design, start to finish. One South African team plans, builds, launches and looks after your website. Monthly plans from R950.",
  // No site-wide canonical: every indexable page sets its own (Home in
  // app/page.tsx), and a root "/" leaked onto the noindex pages and 404s as
  // a canonical pointing at the homepage.
  // Google Search Console ownership check. Emitted as
  // <meta name="google-site-verification" ...>. It lives in the root layout so
  // it appears on every page, which keeps verification working even if Google
  // re-checks a URL other than the homepage. Do not remove after verifying:
  // Search Console re-validates periodically and will drop the property.
  verification: {
    google: "RDMvId_yS37hPFjJbBuZg4A8c1pZ0IBobkOrX6l1Ih4",
  },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    siteName: "GoodGround",
    title: "Web Design & Website Development in South Africa | GoodGround",
    description:
      "An AI-assisted web design studio building websites for small businesses anywhere in South Africa, fully online. Plans from R950 a month for 12 months.",
  },
  // The generated opengraph-image is 1200x630, so it should render as a large
  // card rather than the default small thumbnail.
  twitter: {
    card: "summary_large_image",
    title: "Web Design & Website Development in South Africa | GoodGround",
    description:
      "An AI-assisted web design studio building websites for small businesses anywhere in South Africa, fully online. Plans from R950 a month for 12 months.",
  },
};

// GA only loads when the ID is set AND the visitor has accepted cookies, so
// local dev and preview builds stay out of the reporting data unless you
// deliberately set the var there too.
const gaId = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-scroll-behavior: globals.css sets scroll-behavior:smooth for in-page
    // anchors; without this, Next 16 lets route changes smooth-scroll to top too.
    // suppressHydrationWarning: the head script adds `js` and data-motion to
    // this element before React hydrates. It covers this element only.
    <html
      lang="en-ZA"
      data-scroll-behavior="smooth"
      className={`${soFonts} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      {/* No Nav/Footer/skip-link here: they moved to app/(site)/layout.tsx so
          the homepage, which brings its own chrome, can opt out of them. */}
      <body className="flex min-h-full flex-col">
        {children}
        {/* Renders the consent banner, and GA only once consent is granted.
            Lives inside <body> because the banner is a positioned element. */}
        <Analytics gaId={gaId} />
      </body>
    </html>
  );
}
