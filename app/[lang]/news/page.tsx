import { Footer } from "@/components/Footer";
import { NewsArticleCard } from "@/components/NewsArticleCard";
import { PageShell, READING } from "@/components/v2/PageShell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getArticlesOrSamples } from "@/lib/news-samples";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";

export const generateMetadata = localizedMetadata("news", {
  path: routes.news,
});

export default async function NewsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [articles, dict] = await Promise.all([
    // The sample articles on the test site while none is published.
    getArticlesOrSamples(locale),
    getDictionary(locale),
  ]);

  return (
    <>
      <PageShell title={dict.news.title} lead={dict.news.lead}>
        {articles.length > 0 ? (
          <ul className="col-[2/-2] grid border-t border-r border-sky md:grid-cols-3">
            {articles.map((article) => (
              <li
                key={article._id}
                className="product-card border-b border-l border-sky transition-colors duration-500"
              >
                <NewsArticleCard article={article} locale={locale} />
              </li>
            ))}
          </ul>
        ) : (
          <div
            className={`${READING} border-t border-sky px-(--v2-pad) py-[6svh]`}
          >
            <p className="font-archivo-light text-[17px] leading-normal text-black/70">
              {dict.news.empty}
            </p>
          </div>
        )}
      </PageShell>

      <Footer />
    </>
  );
}
