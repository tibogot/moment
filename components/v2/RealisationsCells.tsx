import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import {
  formatGuestRange,
  formatGuests,
  type EventCopy,
  type EventOccasion,
  type EventOccasionLabels,
  type ResolvedPastEvent,
} from "@/lib/events";
import type { Locale } from "@/lib/i18n/config";
import { formatMonthYear } from "@/lib/i18n/format";
import { routes } from "@/lib/routes";
import { urlFor } from "@/lib/sanity/image";

/** What a card needs: the Studio's events, or the design's samples. */
export type RealisationCard = {
  id: string;
  occasion: EventOccasion;
  guests: number;
  place: string;
  /** ISO date, "2026-09-18". */
  date: string;
  image: string | StaticImageData;
  note?: string;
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
    image: urlFor(event.images[0]).width(900).auto("format").url(),
    note: event.note,
    article: event.article,
  };
}

type RealisationsCellsProps = {
  locale: Locale;
  cards: RealisationCard[];
  copy: EventCopy;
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
 * title, and the headcount (and the Studio's note) under it.
 *
 * On the grid, each card 4 cells wide (four a row on desktop, three on a
 * tablet, one on a phone), inset by the cell padding so two cards stand a
 * padding apart instead of sharing a rule. Nothing at all with no cards.
 */
export function RealisationsCells({
  locale,
  cards,
  copy,
  occasions,
  label,
  heading,
  readLabel,
}: RealisationsCellsProps) {
  if (cards.length === 0) return null;
  const range = formatGuestRange(
    copy,
    cards.map((card) => ({ guests: card.guests }) as ResolvedPastEvent),
  );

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
          {range && (
            <p className="text-body md:col-span-6 md:self-end lg:col-[9/span_7]">
              {range}
            </p>
          )}
        </div>

        {/* Four cells a card: a 16-column row holds four, a 12 three. The
            cards' own padding is the gap between them. */}
        <ul className="col-[2/span_4] grid min-w-0 grid-cols-1 gap-y-[4svh] md:col-[2/span_12] md:grid-cols-3 lg:col-[2/span_16] lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.id} className="min-w-0 px-(--v2-pad)">
              <article>
                <div className="relative aspect-4/3 overflow-hidden bg-sky/20">
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 90vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-3 pt-5 text-left">
                  <p className="text-label text-black/50">
                    {card.place}
                    <span aria-hidden="true"> · </span>
                    <time dateTime={card.date}>
                      {formatMonthYear(locale, card.date)}
                    </time>
                  </p>
                  <h3 className="text-heading">{occasions[card.occasion]}</h3>
                  <p className="text-body-small text-black/70">
                    {formatGuests(copy, card.guests)}
                    {card.note ? ` — ${card.note}` : ""}
                  </p>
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
          ))}
        </ul>
      </div>
    </section>
  );
}
