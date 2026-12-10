import Link from "next/link";

import { CookieLink } from "@/components/so/CookieLink";
import { site } from "@/content/site";
import { Logo } from "./Nav";

const NAV = [
  { label: "Plans", href: "/pricing", hi: true },
  { label: "Website plans", href: "/pricing" },
  { label: "Custom quotes", href: "/pricing#custom" },
  { label: "AI visibility", href: "/services/ai-visibility" },
  { label: "Services", href: "/services", hi: true },
  { label: "Work", href: "/work" },
  { label: "Process", href: "/process" },
  { label: "About", href: "/about" },
  { label: "Articles", href: "/insights" },
];

export function Footer() {
  return (
    <footer className="v3-footer">
      <div className="in">
        <div className="brand">
          <Logo className="lime" />
          <p>
            AI-assisted web design,
            <br />
            start to finish.
          </p>
        </div>
        <nav aria-label="Footer">
          <div>
            <p className="h">Navigation</p>
            <ul>
              {NAV.map((l) => (
                <li key={l.label}>
                  <Link className={l.hi ? "hi" : undefined} href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="h">Legal</p>
            <ul>
              <li>
                <Link href="/legal#terms">Terms</Link>
              </li>
              <li>
                <Link href="/legal#privacy">Privacy</Link>
              </li>
              <li>
                <CookieLink />
              </li>
            </ul>
            <p className="h">Get in touch</p>
            <div className="btns">
              <Link className="v3-btn lime sm" href="/start-project">
                Start my website
              </Link>
              <Link className="v3-btn forest sm" href="/services/ai-visibility#book">
                Free AI check
              </Link>
            </div>
          </div>
          <div>
            <p className="h">Contact</p>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>Serving all of South Africa</li>
              <li>Studio in George, Western Cape</li>
              <li>
                <Link href="/contact">Contact page</Link>
              </li>
              <li>
                <Link href="/faq">FAQ</Link>
              </li>
              {site.socials.map((s) => (
                <li key={s.platform}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="base">
          <p>© {new Date().getFullYear()} GoodGround</p>
          <a href="#main">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
