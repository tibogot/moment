import type { StaticImageData } from "next/image";
import { DrinkCarouselCells } from "@/components/v2/DrinkCarouselCells";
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
};

export function cardFromPastEvent(event: ResolvedPastEvent): RealisationCard {
  return {
    id: event._id,
    occasion: event.occasion,
    guests: event.guests,
    place: event.place,
    date: event.date,
    image: urlFor(event.images[0]).width(900).auto("format").url(),
  };
}

type RealisationsCellsProps = {
  locale: Locale;
  cards: RealisationCard[];
  copy: EventCopy;
  occasions: EventOccasionLabels;
  label: string;
  heading: string;
  prevLabel: string;
  nextLabel: string;
};

/**
 * The events Moment has already catered (1 December 2026, the events page):
 * the Studio's "Réalisations" as a carousel of cards — the coffee page's
 * carousel (DrinkCarouselCells), the kind of event as the card's title and
 * "guests · place · month" as its line, composed here, never typed by hand.
 *
 * Nothing at all with no cards. The page passes the Studio's events, or —
 * while the design is drawn and the Studio is empty — its sample cards.
 */
export function RealisationsCells({
  locale,
  cards,
  copy,
  occasions,
  label,
  heading,
  prevLabel,
  nextLabel,
}: RealisationsCellsProps) {
  if (cards.length === 0) return null;
  const range = formatGuestRange(
    copy,
    cards.map((card) => ({ guests: card.guests }) as ResolvedPastEvent),
  );

  return (
    <DrinkCarouselCells
      label={label}
      heading={heading}
      lead={range ?? undefined}
      drinks={cards.map((card) => ({
        name: occasions[card.occasion],
        line: [
          formatGuests(copy, card.guests),
          card.place,
          formatMonthYear(locale, card.date),
        ]
          .filter(Boolean)
          .join(" · "),
        image: card.image,
      }))}
      prevLabel={prevLabel}
      nextLabel={nextLabel}
    />
  );
}
