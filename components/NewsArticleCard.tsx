import { LocaleLink as Link } from "@/components/LocaleLink";
import { SanityImage } from "@/components/SanityImage";
import { formatArticleDate } from "@/lib/sanity/format";
import type { Locale } from "@/lib/i18n/config";
import { routes } from "@/lib/routes";
import { CdnImage as Image } from "@/components/CdnImage";
import type { ArticleListItem } from "@/lib/news-samples";

type NewsArticleCardProps = {
  article: ArticleListItem;
  /** The page's language, for the date. */
  locale: Locale;
  /**
   * The text inset from the card's sides (the news page's framed cards).
   * Off where the card stands on its own, its text flush with the photo
   * (the events page's row, 1 December 2026).
   */
  inset?: boolean;
};

export function NewsArticleCard({
  article,
  locale,
  inset = true,
}: NewsArticleCardProps) {
  const category = article.categories?.[0]?.title;

  return (
    <article>
      <Link
        href={routes.newsArticle(article.slug.current)}
        className="group block h-full"
      >
        <div className="product-card__image relative aspect-4/3 overflow-hidden">
          {article.sampleImageSrc ? (
            // A sample article's bundled photograph (lib/news-samples).
            <Image
              src={article.sampleImageSrc}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : article.mainImage?.asset ? (
            <SanityImage
              image={article.mainImage}
              alt={article.mainImage.alt ?? article.title}
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : null}
        </div>

        <div
          className={
            inset
              ? "space-y-3 px-(--grid-gutter) py-5 text-left"
              : "space-y-3 pt-5 text-left"
          }
        >
          <div className="text-label flex flex-wrap items-center gap-x-3 gap-y-1 text-black/50">
            {category ? <span>{category}</span> : null}
            {category && article.publishedAt ? (
              <span aria-hidden="true">·</span>
            ) : null}
            {article.publishedAt ? (
              <time dateTime={article.publishedAt}>
                {formatArticleDate(article.publishedAt, locale)}
              </time>
            ) : null}
          </div>

          <h2 className="text-heading">
            {article.title}
          </h2>

          {article.excerpt ? (
            <p className="text-body-small line-clamp-3 text-black/70">
              {article.excerpt}
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
