import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/**
 * Web app manifest (/manifest.webmanifest). The colour is the soil, matching
 * `themeColor` in app/layout.tsx. Icons are sized copies of app/icon.png's
 * original artwork (public/icons/).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: "Website development studio for businesses across South Africa.",
    start_url: "/",
    display: "browser",
    background_color: "#005236",
    theme_color: "#005236",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
