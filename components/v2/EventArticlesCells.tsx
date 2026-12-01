import { LocaleLink as Link } from "@/components/LocaleLink";
import { NewsArticleCard } from "@/components/NewsArticleCard";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import type { Locale } from "@/lib/i18n/config";
import type { ArticleListItem } from "@/lib/news-samples";
import { routes } from "@/lib/routes";

/** One row: three on desktop, two on a tablet, one on a phone. */
const MAX = 3;

/**
 * Articles about events, from Actualités (1 December 2026, the events page,
 * under the Réalisations): the stories of the bigger events. An article's
 * category decides — "Événements", "Evenementen", "Events": the word the
 * owners give it in the Studio, in the article's own language.
 */
export function isEventArticle(article: ArticleListItem) {
  return (article.categories ?? []).some((category) =>
    /[ée]v[ée]nement|evenement|event/i.test(category.title ?? ""),
  );
}

type EventArticlesCellsProps = {
  locale: Locale;
  articles: ArticleListItem[];
  label: string;
  /** "Toutes les actualités". */
  allLabel: string;
};

/**
 * The row: a label and a link to all the news, then the Actualités cards
 * (NewsArticleCard), one row sharing the width, a padding apart, as the
 * Réalisations above. Nothing at all with no article.
 */
export function EventArticlesCells({
  locale,
  articles,
  label,
  allLabel,
}: EventArticlesCellsProps) {
  if (articles.length === 0) return null;

  return (
    <section className="relative w-full bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        cells={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid gap-y-[4svh] py-[7svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/-2] flex min-w-0 flex-wrap items-baseline justify-between gap-4 px-(--v2-pad)">
          <h2 className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </h2>
          <Link
            href={routes.news}
            className="text-label group inline-flex items-center gap-2"
          >
            <span className="animated-underline">{allLabel}</span>
            <span
              className="transition-transform duration-500 group-hover:translate-x-1.5"
              aria-hidden
            >
              &rarr;
            </span>
          </Link>
        </div>
        <ul className="col-[2/span_4] grid min-w-0 grid-cols-1 gap-y-[6svh] md:col-[2/span_12] md:grid-cols-2 lg:col-[2/span_16] lg:grid-cols-3">
          {articles.slice(0, MAX).map((article) => (
            <li
              key={article._id}
              className="min-w-0 px-(--v2-pad) max-lg:[&:nth-child(3)]:hidden max-md:[&:nth-child(2)]:hidden"
            >
              <NewsArticleCard
                article={article}
                locale={locale}
                inset={false}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
