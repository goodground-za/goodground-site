/**
 * Digital business cards, one per team member, at /<slug>-business-card.
 *
 * Adding someone:
 *   1. Put their photos in public/team/ with the same names as Joe's
 *      (<slug>.webp portrait 3:4, <slug>-sm.webp, <slug>-vcard.jpg 480 square,
 *      <slug>-og.jpg 800 square, <slug>-apple-180.png, <slug>-icon-192.png,
 *      <slug>-icon-512.png).
 *   2. Add an entry below. The page, the "Save contact" file and the home
 *      screen app are all built from it. Nothing else to touch.
 *
 * These pages print a mobile number as text, unlike the rest of the site
 * (see `phone` in content/site.ts): the owner asked for it on 2026-12-09, and
 * the pages are noindex and never linked from the site, so they are shared by
 * the person, not found by crawlers.
 */
export type TeamCard = {
  slug: string;
  /** Shown on the card and used as the contact's name. */
  name: string;
  givenName: string;
  familyName: string;
  nickname?: string;
  role: string;
  phone: { display: string; e164: string };
  email: string;
};

export const team: TeamCard[] = [
  {
    slug: "joe",
    name: "Joe Saayman",
    givenName: "Johandre",
    familyName: "Saayman",
    nickname: "Joe",
    role: "Founder & Head Developer",
    phone: { display: "081 772 7669", e164: "+27817727669" },
    email: "joe@goodground.co.za",
  },
];

export const cardPath = (slug: string) => `/${slug}-business-card`;
export const findCard = (slug: string) => team.find((t) => t.slug === slug);
