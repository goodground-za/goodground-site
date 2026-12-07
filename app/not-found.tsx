import type { Metadata } from "next";
import Link from "next/link";

import { NotFoundTracker } from "@/components/gg/utility/NotFoundTracker";
import { Close, Hero, Page, Sec, vars } from "@/components/v3/ui";

/**
 * Without its own metadata this page inherited the root layout's default title.
 * No canonical (a page that doesn't exist has no canonical URL); Next already
 * returns a real HTTP 404 and emits noindex for not-found, so no robots field
 * here (setting one produced two competing robots tags).
 */
export const metadata: Metadata = {
  title: "Page not found",
  description: "That page doesn’t exist. Find GoodGround’s plans, work and contact details.",
};

const TRY: [string, string][] = [
  ["Home", "/"],
  ["Plans", "/pricing"],
  ["Our work", "/work"],
  ["Contact", "/contact"],
];

/** Old live URLs redirect first (next.config.ts), so only truly broken links land here; the tracker reports them. */
export default function NotFound() {
  return (
    <Page close={<Close />}>
      <Hero tone="ink" kick="404" title="This isn’t/good ground." lead="That page has moved, or never existed." />
      <Sec tone="white" label="Try one of these">
        <div className="v3-rows list" data-stagger>
          {TRY.map(([name, href], i) => (
            <Link key={href} href={href} style={vars({ "--i": i, "--row": ["var(--lime)", "var(--lav)", "var(--peach)", "var(--mint)"][i] })}>
              <span className="col">
                <strong>{name}</strong>
              </span>
            </Link>
          ))}
        </div>
      </Sec>
      <NotFoundTracker />
    </Page>
  );
}
