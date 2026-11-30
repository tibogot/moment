import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { cn } from "@/lib/utils";

type OfferCard = {
  title: string;
  body: string;
  href: string;
  /** A URL from the Studio, or a bundled photograph. */
  image: string | StaticImageData;
};

type OfferCardsProps = {
  title: string;
  cards: OfferCard[];
};

/**
 * The home's three services under the moments carousel (25 November 2026):
 * events, companies, the coffee desk — the brief's "particuliers comme
 * entreprises, un déjeuner livré au bureau comme un service traiteur
 * complet". Where grapeandfig.com sets its breakfast / lunch / evening, Moment
 * sets what is not a product: the services.
 *
 * On the 16 / 12 / 4 grid. 16 does not divide by 3, so on desktop the title
 * takes the first 4 cells and the three cards the other 12, 4 each; on a
 * tablet the title takes the first row and the cards 4 cells each; on a
 * phone they stack, 4 cells wide. A card is a 4 × 4 photograph — a 3/4
 * block — and one row for its title and line.
 *
 * Desktop rows: 5 (photograph 4, text 1). Tablet: 1 (title) + 5.
 *
 * A phone (28 November 2026): the three stacked made three screens of
 * photographs, the title pressed onto the first. Now one row you swipe —
 * native scrolling, snapping to each card — the cards 3 cells wide, so one
 * and a third show and the cut one says there is more: a 3 × 3 photograph
 * (3/4) and a row for the text. Rows: 1 (the title, centred in its cell so
 * it clears the cards) + 4. The strip is one grid hole and the cards draw
 * their own rules; from a tablet up the strip is `display: contents` and
 * the cards are grid items again.
 */
export function OfferCards({ title, cards }: OfferCardsProps) {
  const PLACE = [
    "md:col-[2/span_4] md:row-[2/span_5] lg:col-[6/span_4] lg:row-[1/span_5]",
    "md:col-[6/span_4] md:row-[2/span_5] lg:col-[10/span_4] lg:row-[1/span_5]",
    "md:col-[10/span_4] md:row-[2/span_5] lg:col-[14/span_4] lg:row-[1/span_5]",
  ];

  return (
    // The bottom border closes the last row. Pulled up by a rule and raised a
    // layer: a section after it that opens on a rule draws that rule on the
    // same pixels (no double line); one that opens on a band (the footer)
    // leaves it showing. The section after may open on
    // a band (the footer), not a rule.
    <section className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        readout={false}
        subdivide={2}
        linesOnTop
      />
      <div
        className="relative grid [--rows:5] md:[--rows:6] lg:[--rows:5]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
        <div
          data-grid-hole
          className="col-[2/span_4] row-[1] flex items-center p-(--v2-pad) md:col-[2/span_12] md:items-end lg:col-[2/span_4] lg:row-[1/span_5] lg:items-start"
        >
          <h2 className="text-title">{title}</h2>
        </div>

        <div
          data-grid-hole
          className="col-[2/span_4] row-[2/span_4] flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:contents"
        >
          {cards.slice(0, 3).map((card, index) => (
            <Link
              key={card.href}
              href={card.href}
              className={cn(
                "collection-card group grid w-[calc(var(--s-cell-w)*3)] min-w-0 shrink-0 snap-start grid-rows-[3fr_1fr] border-r border-sky transition-colors duration-500 md:w-auto md:grid-rows-[4fr_1fr] md:border-r-0",
                PLACE[index],
              )}
            >
              {/* The photograph and the text are a block each: the grid's own
                rule runs between them, and around them. The photograph is
                4 × 4 cells, edge to edge — the rules are drawn over it. */}
              <div data-grid-hole className="relative overflow-hidden">
                <Image
                  src={card.image}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              {/* Its title and line: one row. */}
              <div
                data-grid-hole
                className="flex min-w-0 flex-col justify-between border-t border-sky p-(--v2-pad) md:border-t-0"
              >
                <h3 className="font-owners-narrow-bold flex items-center justify-between gap-3 text-[length:max(20px,calc(var(--s-cell-h)*0.22))] leading-[0.95] uppercase">
                  {card.title}
                  <span
                    aria-hidden
                    className="text-label transition-transform duration-500 group-hover:translate-x-1.5"
                  >
                    &rarr;
                  </span>
                </h3>
                <p className="text-body-small">{card.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The three services as boxes (30 November 2026, a second version, under
 * OfferCards to compare): the same places on the grid, but each card the
 * product cards' framed box (ProductCell) — set inside its cells by the
 * padding, so the cards stand a padding-wide gap apart instead of sharing
 * the grid's rules; on top its title, its line and the arrow, then a rule,
 * then the photograph inset by the padding. Cream on hover, like them.
 *
 * Same rows as OfferCards: desktop 5 (the title beside the cards), tablet
 * 1 + 5, a phone 1 + 4 with the cards in a row you swipe, 3 cells wide.
 */
export function OfferBoxes({ title, cards }: OfferCardsProps) {
  return (
    <section className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid [--rows:5] md:[--rows:6] lg:[--rows:5]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
        <div
          data-grid-hole
          className="col-[2/span_4] row-[1] flex items-center p-(--v2-pad) md:col-[2/span_12] md:items-end lg:col-[2/span_4] lg:row-[1/span_5] lg:items-start"
        >
          <h2 className="text-title">{title}</h2>
        </div>

        <div
          data-grid-hole
          className="col-[2/span_4] row-[2/span_4] flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:col-[2/span_12] md:row-[2/span_5] md:grid md:grid-cols-3 md:overflow-visible lg:col-[6/span_12] lg:row-[1/span_5]"
        >
          {cards.slice(0, 3).map((card) => (
            <div
              key={card.href}
              className="w-[calc(var(--s-cell-w)*3)] min-w-0 shrink-0 snap-start p-(--v2-pad) md:w-auto"
            >
              <Link
                href={card.href}
                className="collection-card group flex h-full flex-col border border-sky transition-colors duration-500"
              >
                <div className="flex shrink-0 flex-col gap-2 p-(--v2-pad)">
                  <h3 className="text-card-title flex items-start justify-between gap-3">
                    {card.title}
                    <span
                      aria-hidden
                      className="text-label transition-transform duration-500 group-hover:translate-x-1.5"
                    >
                      &rarr;
                    </span>
                  </h3>
                  <p className="text-body-small">{card.body}</p>
                </div>
                <span
                  aria-hidden
                  className="collection-card__rule block h-(--grid-line) shrink-0"
                />
                <div className="min-h-0 flex-1 p-(--v2-pad)">
                  <div className="collection-card__image relative h-full w-full overflow-hidden">
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 75vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The three services, third version (30 November 2026): no title column —
 * the section's label on its own row, as on the other home sections (the
 * reviews, "Pourquoi nous"), and the three cards across the whole width.
 *
 * Each card a framed box like the product cards, a padding apart, the whole
 * of it the link: the photograph first, inset by the padding, then a rule,
 * then the name with its arrow and the line. Cream to sky on hover, the
 * photo zooming a little and the arrow moving, as on the product cards.
 *
 * Rows: the label, the cards (5 rows; 4 on a phone), and an empty row
 * inside the section's rule, so the boxes do not run into it. The cards are
 * one grid hole: a third of the 16 cells each on a desktop (16 does not
 * divide by three, and no rule runs inside the hole to show it), 4 cells on
 * a tablet; on a phone a row you swipe, 3 cells a card so the next one shows.
 */
export function OfferTrio({ title, cards }: OfferCardsProps) {
  return (
    <section
      aria-labelledby="offer-trio-title"
      className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream"
    >
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid [--rows:6] md:[--rows:7]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
        {/* One hole over the label, the cards and the empty row. */}
        <div
          aria-hidden
          data-grid-hole
          className="pointer-events-none col-[2/span_4] row-[1/-1] md:col-[2/span_12] lg:col-[2/span_16]"
        />
        <div className="col-[2/span_4] row-[1] flex min-w-0 items-end p-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_16]">
          <h2
            id="offer-trio-title"
            className="text-label flex items-baseline gap-2"
          >
            <LabelMark />
            {title}
          </h2>
        </div>

        <ul className="col-[2/span_4] row-[2/-2] flex min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:col-[2/span_12] md:grid md:grid-cols-3 md:overflow-visible lg:col-[2/span_16]">
          {cards.slice(0, 3).map((card) => (
            <li
              key={card.href}
              className="w-[calc(var(--s-cell-w)*3)] min-w-0 shrink-0 snap-start p-(--v2-pad) md:w-auto"
            >
              <Link
                href={card.href}
                className="collection-card group flex h-full flex-col border border-sky transition-colors duration-500"
              >
                <div className="min-h-0 flex-1 p-(--v2-pad)">
                  <div className="collection-card__image relative h-full w-full overflow-hidden">
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 48rem) 33vw, 75vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <span
                  aria-hidden
                  className="collection-card__rule block h-(--grid-line) shrink-0"
                />
                <div className="flex shrink-0 flex-col gap-2 p-(--v2-pad) pb-[calc(var(--v2-pad)*1.25)]">
                  <h3 className="font-owners-narrow-bold flex items-center justify-between gap-3 text-[length:max(20px,calc(var(--s-cell-h)*0.22))] leading-[0.95] uppercase">
                    {card.title}
                    <span
                      aria-hidden
                      className="text-label transition-transform duration-500 group-hover:translate-x-1.5"
                    >
                      &rarr;
                    </span>
                  </h3>
                  <p className="text-body-small">{card.body}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
