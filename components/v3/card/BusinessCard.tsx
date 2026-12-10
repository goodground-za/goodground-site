import Image from "next/image";

import { Icon } from "@/components/gg/Icon";
import { Logo } from "@/components/v3/Nav";
import { site } from "@/content/site";
import { cardPath, type TeamCard } from "@/content/team";
import { work } from "@/content/work";
import { CardActions } from "./CardActions";

const SOCIAL_PATHS = {
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
};

export function BusinessCard({ card, url, qr }: { card: TeamCard; url: string; qr: string }) {
  const host = site.url.replace(/^https?:\/\/(www\.)?/, "");
  const links = [
    { icon: "phone" as const, label: "Call", value: card.phone.display, href: `tel:${card.phone.e164}` },
    { icon: "mail" as const, label: "Email", value: card.email, href: `mailto:${card.email}` },
    { icon: "link" as const, label: "Website", value: host, href: site.url },
  ];
  return (
    <main className="bc">
      <article className="bc-card" aria-labelledby="bc-name">
        <header className="bc-top">
          <a href={site.url} aria-label="GoodGround website">
            <Logo className="lime" />
          </a>
        </header>

        <div className="bc-photo">
          <Image src={`/team/${card.slug}.webp`} alt={`${card.name}, smiling, in a white shirt`} fill priority sizes="(min-width: 520px) 440px, 100vw" />
        </div>

        <div className="bc-id">
          <h1 id="bc-name">{card.name}</h1>
          <p className="bc-role">{card.role}</p>
          <p className="bc-org">
            GoodGround <span aria-hidden="true">·</span> Web design across South Africa
          </p>
        </div>

        <a className="bc-save" href={`${cardPath(card.slug)}/contact.vcf`}>
          <Icon name="download" size={22} stroke={2.2} />
          Save contact
        </a>

        <ul className="bc-links">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href}>
                <span className="bc-ic" aria-hidden="true">
                  <Icon name={l.icon} size={20} stroke={2} />
                </span>
                <span className="bc-txt">
                  <span className="bc-lbl">{l.label}</span>
                  <span className="bc-val">{l.value}</span>
                </span>
                <Icon name="chev" size={18} stroke={2} />
              </a>
            </li>
          ))}
        </ul>

        <CardActions name={card.name} url={url} qr={qr} />

        <section className="bc-work" aria-labelledby="bc-work-title">
          <h2 id="bc-work-title">Recent work</h2>
          <ul>
            {work.map((w) => (
              <li key={w.slug}>
                <a href={`${site.url}/work/${w.slug}`}>
                  <span className="bc-work__pic">
                    <Image src={w.src} alt="" fill sizes="112px" />
                  </span>
                  <span className="bc-txt">
                    <span className="bc-val">{w.name}</span>
                    <span className="bc-lbl">{w.kind}</span>
                  </span>
                  <Icon name="chev" size={18} stroke={2} />
                </a>
              </li>
            ))}
          </ul>
          <a className="bc-work__all" href={`${site.url}/work`}>
            See all our work
            <Icon name="arrow" size={18} stroke={2} />
          </a>
        </section>

        <footer className="bc-foot">
          <ul aria-label="GoodGround on social media">
            {site.socials.map((s) => (
              <li key={s.platform}>
                <a href={s.href} aria-label={`GoodGround on ${s.name}`}>
                  <svg className="gg-icon" width="20" height="20" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                    {SOCIAL_PATHS[s.platform]}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <p>Websites for South African businesses</p>
        </footer>
      </article>
    </main>
  );
}
