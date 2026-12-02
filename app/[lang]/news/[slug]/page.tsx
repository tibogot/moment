import type { Metadata } from "next";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { PageShell, READING } from "@/components/v2/PageShell";
import {
  getArticleOrSample,
  getArticleSlugsOrSamples,
  type Article,
} from "@/lib/news-samples";
import { JsonLd } from "@/components/JsonLd";
import { PortableTextContent } from "@/components/PortableTextContent";
import { SanityImage } from "@/components/SanityImage";
import { CdnImage as Image } from "@/components/CdnImage";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary, interpolate } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { articleSchema, breadcrumbSchema, graph } from "@/lib/schema";
import { notFoundMetadata, pageMetadata, toDescription } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { formatArticleDate } from "@/lib/sanity/format";
import { urlFor } from "@/lib/sanity/image";

type NewsArticlePageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

/**
 * Per language, not per slug. An article exists in one language only, so
 * prerendering every slug under every locale would build /nl/news/<french-slug>
 * — a page whose own query then finds nothing and 404s.
 */
export async function generateStaticParams({
  params,
}: {
  params: { lang: string };
}) {
  const slugs = await getArticleSlugsOrSamples(toLocale(params.lang));
  return slugs.map((slug) => ({ slug }));
}

/** 1200x630 crop of the hero image, for the share card and Article schema. */
function shareImage(article: Article) {
  if (!article.mainImage?.asset) return null;

  return {
    url: urlFor(article.mainImage).width(1200).height(630).fit("crop").url(),
    alt: article.mainImage.alt ?? article.title,
  };
}

export async function generateMetadata({
  params,
}: NewsArticlePageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const [article, dict] = await Promise.all([
    getArticleOrSample(locale, slug),
    getDictionary(locale),
  ]);

  if (!article) return notFoundMetadata(dict.common.notFound.title);

  return pageMetadata({
    locale,
    title: article.title,
    description:
      toDescription(article.excerpt) ??
      interpolate(dict.meta.fallback.article, { title: article.title }),
    path: routes.newsArticle(slug),
    image: shareImage(article),
    type: "article",
    // Written in one language; there is no French version to point at.
    singleLanguage: true,
    publishedTime: article.publishedAt,
  });
}

export default async function NewsArticlePage({
  params,
}: NewsArticlePageProps) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const [article, dict] = await Promise.all([
    getArticleOrSample(locale, slug),
    getDictionary(locale),
  ]);

  if (!article) {
    notFound();
  }

  const category = article.categories?.[0]?.title;
  const metadataLine = [
    category,
    article.publishedAt ? formatArticleDate(article.publishedAt, locale) : null,
    // No author picked in the Studio: the article is signed by the brand.
    article.author?.name ?? siteConfig.name,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <JsonLd
        data={graph(
          articleSchema(locale, article, {
            imageUrl: shareImage(article)?.url,
          }),
          breadcrumbSchema(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.nav.news, path: routes.news },
            { name: article.title, path: routes.newsArticle(slug) },
          ]),
        )}
      />

      {/* On the page's 16 / 12 / 4 grid since 28 November 2026: the framed
          intro (category · date · author over the title, the excerpt as the
          lead), the photograph between the spines, the text over cells 1–10
          like the legal pages. */}
      <PageShell
        title={article.title}
        lead={article.excerpt ?? undefined}
        size="intro"
        eyebrow={metadataLine || undefined}
      >
        {article.mainImage?.asset || article.sampleImageSrc ? (
          <div className="col-[2/-2] px-(--v2-pad) pb-(--space-section) md:pb-[8svh]">
            <div className="relative aspect-4/3 w-full overflow-hidden bg-sky/20 md:aspect-16/10">
              {article.sampleImageSrc ? (
                // A sample article's bundled photograph (lib/news-samples).
                <Image
                  src={article.sampleImageSrc}
                  alt=""
                  fill
                  sizes="100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover"
                />
              ) : (
                <SanityImage
                  image={article.mainImage}
                  alt={article.mainImage.alt ?? article.title}
                  sizes="100vw"
                  priority
                />
              )}
            </div>
          </div>
        ) : null}

        {article.body?.length ? (
          <div
            className={`${READING} border-t border-sky px-(--v2-pad) pt-[6svh] pb-(--space-section) md:pb-[8svh]`}
          >
            <PortableTextContent value={article.body} locale={locale} />
          </div>
        ) : null}

        <div className={`${READING} px-(--v2-pad)`}>
          <Link
            href={routes.news}
            className="text-button inline-block border border-sky bg-sky px-3 py-2.5 cta-slide"
          >
            {dict.news.back}
          </Link>
        </div>
      </PageShell>

      <Footer />
    </>
  );
}
