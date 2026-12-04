import type { Metadata } from "next";

import { AiCheck } from "@/components/so/AiCheck";
import { Hero, Points, ServiceData } from "@/components/so/Service";
import { Close, Faq, Lines, Ln, Sec, Shell } from "@/components/so/ui";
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
    <Shell tone="canola" close={<Close title="Get it every/month." action={{ label: "See the plans", href: "/pricing" }} />}>
      <ServiceData name={aiPage.serviceName} description={aiPage.description} path={aiPage.path} faq={FAQ} />
      <Hero
        tone="canola"
        h1="Does AI/recommend/you?"
        lead="People now ask ChatGPT and Google’s AI who to call. Find out if it’s you."
        go={{ label: "Get my free check", href: "#book" }}
        from="Free, once per business."
        icon="M100 50 L440 50 C473 50 500 77 500 110 L500 310 C500 343 473 370 440 370 L270 370 L150 490 L150 370 L100 370 C67 370 40 343 40 310 L40 110 C40 77 67 50 100 50|M146 210 L180 210|M253 210 L287 210|M360 210 L394 210|M500 280 C530 290 540 340 540 470"
      />
      <Sec tone="blue" className="l so-sample" id="sample">
        <Ln x="l" at={150} on="d" />
        <Ln x="l" at={48} on="m" />
        <div className="beside">
          <h2 className="h80">
            <Lines text="See who/gets named." />
          </h2>
          <div className="report">
            <p className="lead">
              “{sample.question}”
            </p>
            <ul>
              {sample.engines.map((e) => (
                <li key={e.name}>
                  <b>{e.name}</b>
                  <span aria-hidden="true">
                    {Array.from({ length: SAMPLE_CHECKS_PER_ENGINE }, (_, i) => (
                      <i key={i} className={i < e.named ? "on" : undefined} />
                    ))}
                  </span>
                  <span>
                    {e.named} of {SAMPLE_CHECKS_PER_ENGINE}
                  </span>
                </li>
              ))}
            </ul>
            <p>An example. This plumber is made up.</p>
          </div>
        </div>
      </Sec>
      <Points
        tone="crop"
        id="how"
        items={[
          ["We ask like a customer.", "Everyday questions, on four AI assistants, three times each."],
          ["We count honestly.", "How often you’re named, and who’s named instead."],
          ["We fix what AI reads.", "Your Google profile, your pages and your listings."],
        ]}
      >
        <Ln x="r" at={130} on="d" />
      </Points>
      <section className="canola so-start so-book" id="book">
        <div className="in">
          <div className="pitch">
            <h2 id="ai-book">
              <Lines text="Get your/free check." />
            </h2>
            <p className="lead">Your report comes by email within 2 business days.</p>
          </div>
          <div className="frame" data-ln="box" data-x="r" data-mx="l">
            <AiCheck full={typedFreeCheck().full} nextRun={firstOfNextMonth()} />
          </div>
        </div>
      </section>
      <Sec tone="blue" className="l so-ask">
        <Faq title="People/ask us." items={FAQ} />
      </Sec>
    </Shell>
  );
}
