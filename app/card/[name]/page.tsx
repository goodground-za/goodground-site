import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";

import { BusinessCard } from "@/components/v3/card/BusinessCard";
import { v3Fonts } from "@/components/v3/fonts";
import { site } from "@/content/site";
import { cardPath, findCard, team } from "@/content/team";
import "@/components/v3/v3.css";
import "@/components/v3/card/card.css";

/**
 * A team member's digital business card. The public address is
 * /<slug>-business-card, rewritten here in next.config.ts. Shared by link
 * only: noindex, not in the sitemap, not linked from the site.
 */
export const dynamicParams = false;
export const generateStaticParams = () => team.map((t) => ({ name: t.slug }));

type Props = { params: Promise<{ name: string }> };

export const viewport: Viewport = {
  themeColor: "#005236",
  // Lets the card run edge to edge on phones with a notch; card.css pads by the safe area.
  viewportFit: "cover",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = findCard((await params).name);
  if (!card) return {};
  const href = cardPath(card.slug);
  const title = `${card.name} | GoodGround`;
  const description = `${card.role} at GoodGround. Save my contact details in one tap.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: href },
    robots: { index: false, follow: false },
    manifest: `${href}/manifest.webmanifest`,
    icons: { apple: `/team/${card.slug}-apple-180.png` },
    appleWebApp: { capable: true, title: card.nickname ?? card.name, statusBarStyle: "black-translucent" },
    openGraph: {
      type: "profile",
      title,
      description,
      url: href,
      images: [{ url: `/team/${card.slug}-og.jpg`, width: 800, height: 800, alt: card.name }],
    },
    twitter: { card: "summary", title, description, images: [`/team/${card.slug}-og.jpg`] },
  };
}

export default async function CardPage({ params }: Props) {
  const card = findCard((await params).name);
  if (!card) notFound();
  const url = `${site.url}${cardPath(card.slug)}`;
  // Drawn at build time, so the page ships the QR code as plain SVG and no library.
  const qr = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0c1e18", light: "#ffffff" } });
  return (
    <div className={`v3 ${v3Fonts}`}>
      <BusinessCard card={card} url={url} qr={qr} />
    </div>
  );
}
