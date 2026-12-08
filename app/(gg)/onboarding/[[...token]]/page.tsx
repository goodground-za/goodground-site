import type { Metadata } from "next";

import { parseTrack } from "@/components/gg/onboarding/steps";
import { v3Fonts } from "@/components/v3/fonts";
import { Brief } from "@/components/v3/onboarding/Brief";
import "@/components/v3/v3.css";
import "@/components/v3/onboarding/brief.css";

// Private working document sent by link: never indexed, never in the sitemap, never linked from the site.
export const metadata: Metadata = {
  title: { absolute: "Client onboarding | GoodGround" },
  description: "Your private project brief for GoodGround.",
  // Its own canonical (every token link is the same form), not the homepage.
  alternates: { canonical: "/onboarding" },
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function OnboardingPage({ params, searchParams }: { params: Promise<{ token?: string[] }>; searchParams: Promise<Search> }) {
  const { token } = await params;
  const query = await searchParams;
  // The token names the local draft, so two clients on one computer never share a brief.
  const key = (token?.[0] ?? "default").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) || "default";
  // ?track=local is the short brief; anything else is the full one. ?plan= and the prefill
  // parameters are read in the browser (Brief.tsx) and whitelisted there.
  const track = parseTrack(first(query.track));
  return (
    <div className={`v3 ${v3Fonts}`}>
      <Brief token={key} track={track} />
    </div>
  );
}
