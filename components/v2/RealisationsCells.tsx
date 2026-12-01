import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import {
  type EventOccasion,
  type EventOccasionLabels,
  type ResolvedPastEvent,
} from "@/lib/events";
import type { Locale } from "@/lib/i18n/config";
import { formatMonthYear } from "@/lib/i18n/format";
import { routes } from "@/lib/routes";
import { urlFor } from "@/lib/sanity/image";
import { cn } from "@/lib/utils";

/** The large one, then one row of three at most. */
const MAX = 4;

/** What a card needs: the Studio's events, or the design's samples. */
export type RealisationCard = {
  id: string;
  occasion: EventOccasion | null;
  guests: number | null;
  /** The Studio's title; else the kind of event. */
  title?: string;
  place: string;
  /** ISO date, "2026-09-18". */
  date: string;
  /** None on a template card: a sky block says where the photo goes. */
  image?: string | StaticImageData;
  note?: string;
  /**
   * A template card (1 December 2026, the designer: the invented events read
   * as real ones): its title and line written out, not composed from facts.
   */
  template?: { title: string; line: string; photo: string };
  /** A write-up in Actualités, in the language being read. */
  article?: { title: string; slug: string } | null;
};

export function cardFromPastEvent(event: ResolvedPastEvent): RealisationCard {
  return {
    id: event._id,
    occasion: event.occasion,
    guests: event.guests,
    place: event.place,
    date: event.date,
    image: event.images[0]
      ? urlFor(event.images[0]).width(900).auto("format").url()
      : undefined,
    note: event.note,
    title: event.title,
    article: event.article,
  };
}

type RealisationsCellsProps = {
  locale: Locale;
  cards: RealisationCard[];
  occasions: EventOccasionLabels;
  label: string;
  heading: string;
  /** "Lire l'article", on a card linked to a write-up. */
  readLabel: string;
};

/**
 * The events Moment has already catered (1 December 2026, the events page),
 * as the Actualités cards (NewsArticleCard), not the products': a photo 4/3,
 * a grey line — the place and the month — then the kind of event as the
 * title, and the Studio's short note under it (1 December 2026: the
 * headcount left the cards, and the header's "de 16 à 120 personnes" with
 * it).
 *
 * A preview: the first (the latest, or a pinned one) large, its text beside
 * it, then one row of three on desktop (two on a tablet, one on a phone).
 * Nothing at all with no cards.
 */
export function RealisationsCells({
  locale,
  cards,
  occasions,
  label,
  heading,
  readLabel,
}: RealisationsCellsProps) {
  if (cards.length === 0) return null;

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
        className="relative grid gap-y-[5svh] py-[7svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] grid min-w-0 gap-x-(--grid-gutter) gap-y-4 px-(--v2-pad) md:col-[2/span_12] md:grid-cols-12 lg:col-[2/span_16] lg:grid-cols-16">
          <h2 className="text-label flex items-baseline gap-2 md:col-span-12 lg:col-span-16">
            <LabelMark />
            {label}
          </h2>
          <p className="text-heading max-w-full wrap-break-word md:col-span-6 lg:col-span-7">
            {heading}
          </p>
        </div>

        {/* A preview, not the archive (1 December 2026): the latest (or
            pinned) one large — its photo across cells 1–10, its text beside
            it on 12–16, at the foot — then one row: three on desktop, two
            on a tablet, one on a phone. The row's cards share the width, a
            padding apart (two empty cells between them read as too much). */}
        <ul className="col-[2/span_4] grid min-w-0 grid-cols-1 gap-y-[6svh] md:col-[2/span_12] md:grid-cols-2 lg:col-[2/span_16] lg:grid-cols-3">
          {cards.slice(0, MAX).map((card, index) => {
            const featured = index === 0;
            return (
              <li
                key={card.id}
                className={
                  featured
                    ? "col-span-full min-w-0 md:grid md:grid-cols-12 lg:grid-cols-16"
                    : cn(
                        "min-w-0 px-(--v2-pad)",
                        index === 2 && "max-md:hidden",
                        index === 3 && "max-lg:hidden",
                      )
                }
              >
                <article
                  className={
                    featured
                      ? "contents md:grid md:col-span-12 md:grid-cols-subgrid lg:col-span-16"
                      : undefined
                  }
                >
                  <div
                    className={cn(
                      "relative overflow-hidden bg-sky/20",
                      featured
                        ? "mx-(--v2-pad) aspect-4/3 md:col-span-12 md:aspect-16/9 lg:col-span-10 lg:aspect-3/2"
                        : "aspect-4/3",
                    )}
                  >
                    {card.image ? (
                      <Image
                        src={card.image}
                        alt=""
                        fill
                        sizes={
                          featured
                            ? "(max-width: 1440px) 90vw, 62vw"
                            : "(max-width: 768px) 90vw, 25vw"
                        }
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-label absolute inset-0 flex items-center justify-center bg-sky">
                        {card.template?.photo}
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "space-y-3 pt-5 text-left",
                      featured &&
                        "px-(--v2-pad) md:col-span-8 lg:col-[12/span_5] lg:self-end lg:pt-0",
                    )}
                  >
                    <p className="text-label text-black/50">
                      {card.template ? (
                        card.template.line
                      ) : (
                        <>
                          {card.place}
                          <span aria-hidden="true"> · </span>
                          <time dateTime={card.date}>
                            {formatMonthYear(locale, card.date)}
                          </time>
                        </>
                      )}
                    </p>
                    <h3 className={featured ? "text-title" : "text-heading"}>
                      {card.template?.title ??
                        card.title ??
                        (card.occasion ? occasions[card.occasion] : "")}
                    </h3>
                    {card.note && (
                      <p
                        className={
                          featured
                            ? "text-body text-black/70"
                            : "text-body-small line-clamp-3 text-black/70"
                        }
                      >
                        {card.note}
                      </p>
                    )}
                    {card.article && (
                      <Link
                        href={routes.newsArticle(card.article.slug)}
                        className="text-label animated-underline inline-block"
                      >
                        {readLabel}
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
