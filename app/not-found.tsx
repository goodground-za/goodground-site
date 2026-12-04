import type { Metadata } from "next";
import Link from "next/link";

import { NotFoundTracker } from "@/components/gg/utility/NotFoundTracker";
import { Close, Lines, Ln, Sec, Shell } from "@/components/so/ui";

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
    <Shell tone="soil" close={<Close />}>
      <Sec tone="soil" className="so-top so-talk">
        <h1>
          <Lines text="This isn’t/good ground." />
        </h1>
        <p className="lead">That page has moved, or never existed.</p>
        <Ln t="start" x="r" at={460} on="d" />
        <Ln t="start" x="r" at={250} on="m" />
      </Sec>
      <Sec tone="blue" className="l so-rows">
        <Ln x="l" />
        {TRY.map(([name, href]) => (
          <Link key={href} href={href}>
            <strong>{name}</strong>
          </Link>
        ))}
        <Ln x="r" on="d" />
      </Sec>
      <NotFoundTracker />
    </Shell>
  );
}
