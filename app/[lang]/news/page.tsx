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
          // Each card its own framed box, a cell's padding apart, as the
          // product cards (1 December 2026: sharing their rules, the cards
          // read as one table).
          <ul className="col-[2/-2] grid gap-y-[2svh] md:grid-cols-3">
            {articles.map((article) => (
              <li key={article._id} className="p-(--v2-pad)">
                <div className="product-card h-full border border-sky transition-colors duration-500">
                  <NewsArticleCard article={article} locale={locale} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div
            className={`${READING} border-t border-sky px-(--v2-pad) py-[6svh]`}
          >
            <p className="text-body-small text-black/70">{dict.news.empty}</p>
          </div>
        )}
      </PageShell>

      <Footer />
    </>
  );
}
