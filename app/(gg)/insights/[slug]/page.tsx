import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { ArticleBlocks, slugify } from "@/components/gg/article/ArticleBlocks";
import { ShortAnswerCard } from "@/components/gg/article/ShortAnswer";
import { GgMotion } from "@/components/gg/motion/GgMotion";
import { formatLong } from "@/components/gg/insights/data";
import { Close, Page } from "@/components/v3/ui";
import { articleWordCount, articles, getArticle } from "@/content/articles";
import { site } from "@/content/site";
import "@/components/gg/gg.css";
import "@/components/gg/article/article.css";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

// Unknown slugs 404 through the branded app/not-found.tsx (with lang and one
// H1) instead of rendering on demand into the bare error shell.
export const dynamicParams = false;

// Next 16: params is a Promise and must be awaited.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const url = `${site.url}/insights/${article.slug}`;
  return {
    title: { absolute: `${article.metaTitle} | GoodGround` },
    description: article.metaDescription,
    alternates: { canonical: `/insights/${article.slug}` },
    openGraph: { type: "article", url, title: article.metaTitle, description: article.metaDescription, publishedTime: article.date },
    // Without its own twitter block, this would inherit the root layout's static homepage
    // title/description on X/Twitter shares specifically.
    twitter: { card: "summary_large_image", title: article.metaTitle, description: article.metaDescription },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const articleUrl = `${site.url}/insights/${article.slug}`;
  const headings = article.body.flatMap((b) => (b.type === "h2" ? [{ id: slugify(b.text), text: b.text }] : []));
  const faqs = article.body.flatMap((b) => (b.type === "faq" ? b.items : []));

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": articleUrl,
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.date,
    dateModified: article.date,
    author: { "@type": "Organization", name: article.author, url: site.url },
    publisher: { "@id": `${site.url}/#organization` },
    mainEntityOfPage: articleUrl,
    // The per-article opengraph-image route Next already generates (1200x630).
    image: `${articleUrl}/opengraph-image`,
    keywords: article.keyword,
    inLanguage: "en-ZA",
    // Derived from the real content, so neither can drift from what is on the page.
    wordCount: articleWordCount(article),
    articleSection: article.category,
  };

  return (
    <Page close={<Close title="Own your/plot." />}>
      <BreadcrumbSchema
        trail={[
          { name: "Articles", path: "/insights" },
          { name: article.title, path: `/insights/${article.slug}` },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {faqs.length ? <FAQSchema items={faqs.map((f) => ({ question: f.question, answer: f.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") }))} id="article-faq" /> : null}
      <section className="v3-top v3-art-top t-butter">
        <div className="in">
          <div className="copy">
            <p className="kick">
              <Link href="/insights">Articles</Link>
            </p>
            <h1>{article.title}</h1>
            <p className="lead">
              {formatLong(article.date)}, {article.readingMinutes} min read
            </p>
          </div>
        </div>
      </section>
      <section className="v3-sec t-white v3-art" aria-label="Article">
        <div className="in">
          <div className="pic">
            <Image src="/so/market.webp" width={1536} height={864} alt="From above: a crowded market, and one stall on its own plot" priority sizes="(min-width: 1312px) 1312px, 92vw" />
          </div>
          <div className="body">
            <nav aria-label="On this page" className="toc">
              <p>On this page</p>
              <ul>
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <article className="gg ar-page">
              {article.shortAnswer ? <ShortAnswerCard data={article.shortAnswer} /> : null}
              <div id="article-body" className="ar-article__body">
                <ArticleBlocks blocks={article.body} slug={article.slug} />
              </div>
            </article>
          </div>
        </div>
      </section>
      <GgMotion />
    </Page>
  );
}
