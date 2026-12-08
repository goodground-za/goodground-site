import type { Metadata } from "next";

import { AiCheck } from "@/components/so/AiCheck";
import { Points, ServiceData, ServiceTop } from "@/components/v3/Service";
import { Close, Faq, Lines, Page, Sec, vars } from "@/components/v3/ui";
import { SAMPLE_CHECKS_PER_ENGINE, aiPage, sample } from "@/content/aiVisibility";
import { firstOfNextMonth } from "@/lib/freeCheck";
import { typedFreeCheck } from "@/lib/liveCounters";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: aiPage.title };

export const metadata: Metadata = {
  title,
  description: aiPage.description,
  alternates: { canonical: aiPage.path },
  ...pageSocialMeta({ title, description: aiPage.description, path: aiPage.path }),
};

const FAQ: [string, string][] = [
  ["Can you make AI recommend me?", "Nobody can promise that. We fix what AI reads about you and show you if it’s working."],
  ["Why isn’t the check instant?", "We run it ourselves and read the results before you see them."],
  ["Do I need a GoodGround website?", "Not for the free check."],
  ["Can I get this every month?", "Yes. A monthly report comes with the Plus and Pro plans."],
];

export default function AiVisibility() {
  return (
    <Page close={<Close title="Get it every/month." action={{ label: "See the plans", href: "/pricing" }} />}>
      <ServiceData name={aiPage.serviceName} description={aiPage.description} path={aiPage.path} faq={FAQ} />
      <ServiceTop
        tone="forest"
        kick="AI visibility for local businesses"
        h1="Does AI/recommend/you?"
        lead="People now ask ChatGPT and Google’s AI who to call. Find out if it’s you."
        go={{ label: "Get my free check", href: "#book" }}
        from="Free, once per business."
        photo={{ src: "/v3/ai-check.webp", alt: "Someone holding a phone showing local businesses on a map" }}
      />

      <Sec tone="ink" id="sample" label="A sample report">
        <div className="v3-split">
          <div>
            <Lines text="See who/gets named." className="h-l" />
            <p className="lead-txt" data-reveal>
              The report shows how often each AI assistant names you.
            </p>
          </div>
          <figure className="v3-sample" data-reveal>
            <blockquote>
              <p>“{sample.question}”</p>
            </blockquote>
            <ul>
              {sample.engines.map((e) => (
                <li key={e.name}>
                  <b>{e.name}</b>
                  <span className="dots" aria-hidden="true">
                    {Array.from({ length: SAMPLE_CHECKS_PER_ENGINE }, (_, i) => (
                      <i key={i} className={i < e.named ? "on" : undefined} style={vars({ "--i": i })} />
                    ))}
                  </span>
                  <span>
                    {e.named} of {SAMPLE_CHECKS_PER_ENGINE}
                  </span>
                </li>
              ))}
            </ul>
            <figcaption>An example. This plumber is made up.</figcaption>
          </figure>
        </div>
      </Sec>

      <Points
        id="how"
        title="How it/works."
        items={[
          ["We ask like a customer.", "Everyday questions, on four AI assistants, three times each."],
          ["We count honestly.", "How often you’re named, and who’s named instead."],
          ["We fix what AI reads.", "Your Google profile, your pages and your listings."],
        ]}
      />

      <Sec tone="mint" id="book" className="v3-book" label="Book your free check">
        <div className="v3-split">
          <div>
            <Lines text="Get your/free check." className="h-l" id="ai-book" />
            <p className="lead-txt" data-reveal>
              Your report comes by email within 2 business days.
            </p>
          </div>
          <div className="v3-form">
            <AiCheck full={typedFreeCheck().full} nextRun={firstOfNextMonth()} />
          </div>
        </div>
      </Sec>

      <Faq title="People/ask us." items={FAQ} />
    </Page>
  );
}
