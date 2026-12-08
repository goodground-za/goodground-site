import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/**
 * Shared builder for every opengraph-image route: the picture that shows when
 * someone shares a page. Designed in Figma first: "Link preview V3 / Home" and
 * "Link preview V3 / Inner page template" (file gqmP1TVYUfrOdZGCl3Fb5M).
 *
 * Fonts and photos ship as repo assets in this folder, so the build needs no
 * network. Satori (behind ImageResponse) reads TTF, OTF or WOFF, not WOFF2, and
 * PNG or JPEG, not WebP. Parkinsans is pinned to a static Bold: Satori renders
 * a variable font at its default axis otherwise.
 *
 * home-bg.jpg is the hero studio photo with the scrim and the forest arch
 * already baked in, so the homepage card is text on one image. studio-panel.jpg
 * is the same photo cropped for the arched panel on every other card. Both were
 * made from public/v3/src/hero-studio.png.
 */

export const OG_SIZE = { width: 1200, height: 630 };
// JPEG, not the PNG ImageResponse makes: a photo card is ~560 KB as PNG and
// ~90 KB as JPEG, and WhatsApp (the main way this audience shares) drops the
// thumbnail for large preview images.
export const OG_CONTENT_TYPE = "image/jpeg";

async function toJpeg(png: ImageResponse) {
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": OG_CONTENT_TYPE } });
}

const FOREST = "#0C1E18";
const LIME = "#E6FF55";
const WHITE = "#FFFFFF";

const dir = (file: string) => join(process.cwd(), "app/_og", file);

async function assets(photo: "home-bg.jpg" | "studio-panel.jpg") {
  const [display, medium, semibold, logo, image] = await Promise.all([
    readFile(dir("Parkinsans-Bold.ttf")),
    readFile(dir("InstrumentSans-Medium.ttf")),
    readFile(dir("InstrumentSans-SemiBold.ttf")),
    readFile(join(process.cwd(), "public/logos/gg-horizontal.svg"), "utf8"),
    readFile(dir(photo)),
  ]);
  // The wordmark's paths carry no fill, so they default to black. The site
  // inverts it with a CSS filter, which Satori does not implement; a fill on
  // the root element survives into the render.
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(
    logo.replace("<svg ", `<svg fill="${WHITE}" `),
  ).toString("base64")}`;
  const photoSrc = `data:image/jpeg;base64,${image.toString("base64")}`;
  const fonts = [
    { name: "Display", data: display, style: "normal" as const, weight: 700 as const },
    { name: "Body", data: medium, style: "normal" as const, weight: 500 as const },
    { name: "Body", data: semibold, style: "normal" as const, weight: 600 as const },
  ];
  return { logoSrc, photoSrc, fonts };
}

/** The homepage card: a small copy of the website hero. */
export async function renderHomeOgCard() {
  const { logoSrc, photoSrc, fonts } = await assets("home-bg.jpg");
  return toJpeg(new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: FOREST }}>
        {/* next/image has no meaning here: this renders in Satori, not a browser. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} width={1200} height={630} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={210} height={39} alt="" style={{ position: "absolute", top: 48, left: 56 }} />
        <div
          style={{
            position: "absolute",
            top: 128,
            left: 0,
            width: 1200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: "Display",
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 0.95,
            letterSpacing: -2.24,
            color: LIME,
          }}
        >
          <div style={{ display: "flex" }}>Web design,</div>
          <div style={{ display: "flex" }}>start to finish*</div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 424,
            left: 0,
            width: 1200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: "Body",
            fontWeight: 500,
            fontSize: 28,
            lineHeight: 1.25,
            color: WHITE,
          }}
        >
          <div style={{ display: "flex" }}>*AI-assisted. One team plans it, builds it,</div>
          <div style={{ display: "flex" }}>launches it and looks after it.</div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 530,
            left: 0,
            width: 1200,
            display: "flex",
            justifyContent: "center",
            fontFamily: "Body",
            fontWeight: 600,
            fontSize: 24,
            color: LIME,
          }}
        >
          goodground.co.za · from R950 a month
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  ));
}

/** Every other page: section label and page title, with the studio photo in an arch. */
export async function renderOgCard({
  eyebrow,
  title,
}: {
  /** The section of the site, shown above the title. */
  eyebrow: string;
  /** The headline. Keep it short; long titles step down in size. */
  title: string;
}) {
  const { logoSrc, photoSrc, fonts } = await assets("studio-panel.jpg");
  const size = title.length > 60 ? 50 : title.length > 38 ? 58 : 68;
  return toJpeg(new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: FOREST }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          width={540}
          height={590}
          alt=""
          style={{ position: "absolute", top: 40, left: 620, borderTopLeftRadius: 270, borderTopRightRadius: 270 }}
        />
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 64,
            bottom: 56,
            width: 520,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={200} height={38} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Body",
                fontWeight: 600,
                fontSize: 22,
                letterSpacing: 2.64,
                textTransform: "uppercase",
                color: WHITE,
                marginBottom: 16,
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Display",
                fontWeight: 700,
                fontSize: size,
                lineHeight: 1,
                letterSpacing: size * -0.02,
                color: LIME,
              }}
            >
              {title}
            </div>
          </div>
          <div style={{ display: "flex", fontFamily: "Body", fontWeight: 600, fontSize: 22, color: WHITE }}>
            goodground.co.za
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  ));
}
