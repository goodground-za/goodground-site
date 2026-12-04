import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Shared builder for every opengraph-image route: the picture that shows when
 * someone shares a page.
 *
 * The heading font ships as a repo asset, so the build needs no network for it.
 * Satori (behind ImageResponse) reads TTF, OTF or WOFF, not the WOFF2 the site
 * itself serves.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const COLOURS: Record<string, string> = { Services: "#1b3fc4", Industries: "#103a1b", Insights: "#1b3fc4", Pricing: "#103a1b" };

export async function renderOgCard({
  eyebrow,
  title,
}: {
  /** The section of the site. It picks the colour. */
  eyebrow?: string;
  /** The headline. Keep it short; long strings shrink to fit awkwardly. */
  title: string;
}) {
  const [font, logo] = await Promise.all([
    readFile(join(process.cwd(), "app/_og/SpecialGothicExpandedOne.ttf")),
    readFile(join(process.cwd(), "public/logos/gg-horizontal.svg"), "utf8"),
  ]);

  // The wordmark's paths carry no fill, so they default to black — the site
  // inverts it with a CSS filter, which Satori does not implement. Setting the
  // fill on the root element is the equivalent that survives into the render.
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(
    logo.replace("<svg ", '<svg fill="#ffffff" '),
  ).toString("base64")}`;

  const size = title.length > 70 ? 52 : title.length > 42 ? 64 : 84;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: COLOURS[eyebrow ?? ""] ?? "#a23a17",
          color: "#ffffff",
          padding: "64px 72px 72px",
          fontFamily: "Display",
        }}
      >
        {/* The line, as on the site. */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <path d="M520 97 L1030 97 C1085 97 1130 142 1130 197 L1130 630" fill="none" stroke="#ffffff" strokeWidth="28" />
        </svg>
        {/* Width is set explicitly because Satori does not infer it from the SVG's viewBox.
            next/image has no meaning here: this renders in Satori, not a browser. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={352} height={66} alt="" />
        <div style={{ display: "flex", fontSize: size, lineHeight: 1.02, letterSpacing: size * -0.025, maxWidth: 980 }}>{title}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Display", data: font, style: "normal", weight: 400 }] },
  );
}
