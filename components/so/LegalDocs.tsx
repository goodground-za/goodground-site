import { company, lastUpdated, noticeSections, privacySections, providers, rights, shortVersion, termsSections, type Block } from "@/components/gg/legal/data";
import { site } from "@/content/site";
import { CookieLink } from "./CookieLink";

/** The full legal wording from legal/data.ts, unchanged, in the new design. */
const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace("popia", "POPIA").replace("vat ", "VAT ");
const date = (s: string) => s.toLowerCase().replace(/[a-z]+/, (m) => ({ oct: "October", nov: "November", dec: "December" })[m] ?? m);

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p":
    case "note":
    case "banner":
    case "callout":
      return <p className={b.t}>{b.text}</p>;
    case "chips":
      return (
        <>
          <p>{b.lead}</p>
          <ul>
            {b.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </>
      );
    case "providers":
      return (
        <dl className="who">
          {providers.map((p) => (
            <div key={p.name}>
              <dt>{p.name}</dt>
              <dd>
                {p.purpose}. {p.when}.
              </dd>
            </div>
          ))}
        </dl>
      );
    case "rights":
      return (
        <>
          <dl className="who">
            {rights.map((r) => (
              <div key={r.key}>
                <dt>{r.title}</dt>
                <dd>{r.copy}.</dd>
              </div>
            ))}
          </dl>
          <p>
            <a href={`mailto:${site.email}?subject=${encodeURIComponent("Privacy request")}`}>Email us a privacy request</a>
          </p>
        </>
      );
    case "cookies":
      return (
        <p className="cookies">
          <CookieLink />
        </p>
      );
  }
}

function Company() {
  const officer = company.informationOfficer;
  return (
    <dl className="who">
      {company.rows.map((r) => (
        <div key={r.label}>
          <dt>{title(r.label)}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
      {officer ? (
        <div>
          <dt>Information Officer</dt>
          <dd>
            {officer.name}, <a href={`mailto:${officer.email}`}>{officer.email}</a>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

const DOCS = [
  { id: "notice", label: "Legal notice", items: noticeSections.map((s) => ({ id: s.id, label: s.label ?? s.title })).concat({ id: "sec-company", label: "Who we are" }) },
  { id: "privacy", label: "Privacy policy", items: privacySections.slice(1).map((s) => ({ id: s.id, label: s.label ?? s.title })) },
  { id: "terms", label: "Terms", items: termsSections.map((s) => ({ id: s.id, label: s.title })) },
];

function Doc({ id, children }: { id: "notice" | "privacy" | "terms"; children: React.ReactNode }) {
  const doc = DOCS.find((d) => d.id === id)!;
  return (
    <div className="doc" id={id}>
      <nav aria-label={`On this page: ${doc.label}`} className="toc">
        <p>{doc.label}</p>
        <ul>
          {doc.items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`}>{i.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="text">
        <p className="when">Last updated {date(lastUpdated[id])}</p>
        {children}
      </div>
    </div>
  );
}

export function LegalDocs() {
  return (
    <>
      <Doc id="notice">
        {noticeSections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            {s.blocks.map((b, i) => (
              <BlockView key={i} b={b} />
            ))}
          </section>
        ))}
        <section id="sec-company">
          <h2>Who we are</h2>
          <Company />
        </section>
      </Doc>
      <Doc id="privacy">
        <section id="sec-short">
          <h2>The short version</h2>
          <dl className="who">
            {shortVersion.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.copy}</dd>
              </div>
            ))}
          </dl>
        </section>
        {privacySections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            {s.blocks.map((b, i) => (
              <BlockView key={i} b={b} />
            ))}
            {s.id === "sec-contact" ? (
              <p>
                Questions about this policy or your data? <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            ) : null}
          </section>
        ))}
      </Doc>
      <Doc id="terms">
        {termsSections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            <p>{s.summary}</p>
            {s.topics ? (
              <ul>
                {s.topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : null}
            {s.wording?.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </Doc>
    </>
  );
}
