import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/content/site";
import type { TeamCard } from "@/content/team";

/**
 * A vCard 3.0 file. 3.0 rather than 4.0 because it is the version iPhone
 * Contacts and Android both import cleanly, photo included.
 */
const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

// Lines longer than 75 characters are folded: CRLF, then a space.
const fold = (line: string) => {
  const out: string[] = [];
  for (let i = 0; i < line.length; i += i === 0 ? 75 : 74) out.push((i === 0 ? "" : " ") + line.slice(i, i === 0 ? 75 : i + 74));
  return out.join("\r\n");
};

export async function buildVCard(card: TeamCard) {
  // Read at build time (the routes are static), so the file carries the photo itself.
  const photo = await readFile(path.join(process.cwd(), "public", "team", `${card.slug}-vcard.jpg`)).catch(() => null);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(card.familyName)};${esc(card.givenName)};;;`,
    `FN:${esc(card.name)}`,
    card.nickname ? `NICKNAME:${esc(card.nickname)}` : "",
    `ORG:${esc(site.name)}`,
    `TITLE:${esc(card.role)}`,
    `TEL;TYPE=CELL,VOICE:${card.phone.e164}`,
    `EMAIL;TYPE=INTERNET,WORK:${card.email}`,
    `URL;TYPE=WORK:${site.url}`,
    `ADR;TYPE=WORK:;;;${esc(site.address.locality)};${esc(site.address.region)};;South Africa`,
    ...site.socials.map((s) => `X-SOCIALPROFILE;TYPE=${s.platform}:${s.href}`),
    photo ? `PHOTO;ENCODING=b;TYPE=JPEG:${photo.toString("base64")}` : "",
    `REV:${new Date().toISOString().slice(0, 10)}`,
    "END:VCARD",
  ].filter(Boolean);
  return lines.map(fold).join("\r\n") + "\r\n";
}
