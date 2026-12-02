import Image, { type StaticImageData } from "next/image";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";

/*
 * The À propos page's own sections on the 16 / 12 / 4 grid (28 November
 * 2026), for the parts the home's v2 sections do not already cover: text in
 * quarter columns (the values, what Moment does), the facts, and the closing
 * call. Each is one section with the frame (the rule on top, the two
 * spines) and the text a cell's padding (--v2-pad) in from the lines.
 */

const LABEL = "text-label";
const BODY = "text-body text-pretty";

function Frame({
  children,
  theme = "cream",
  compact = false,
}: {
  children: React.ReactNode;
  theme?: "cream" | "sky";
  /** Less air above and below (2 December 2026: the closing band). */
  compact?: boolean;
}) {
  return (
    <section
      className={`relative w-full ${theme === "sky" ? "bg-sky" : "bg-cream"}`}
    >
      <CellGrid
        lineClassName={theme === "sky" ? "bg-cream" : "bg-sky"}
        subdivide={2}
        cells={false}
        readout={false}
        bands={false}
      />
      <div
        className={`relative grid ${compact ? "pt-[7svh] pb-(--space-section) md:pb-[8svh]" : "py-(--space-section) md:pt-[10svh] md:pb-[12svh]"}`}
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        {children}
      </div>
    </section>
  );
}

type ColumnsCellsProps = {
  label: string;
  /** Two paragraphs above the columns: one on each half of the grid. */
  lead?: string;
  aside?: string;
  items: { title: string; body: string }[];
};

/**
 * A label, optionally two paragraphs on the two halves, then the items a
 * quarter of the grid each from a desktop up (4 cells of 16), two across on
 * a tablet (6 of 12), stacked on a phone — the FAQ's steps, with titles.
 */
export function ColumnsCells({ label, lead, aside, items }: ColumnsCellsProps) {
  return (
    <Frame>
      <h2 className={`col-[2/-2] px-(--v2-pad) ${LABEL}`}>{label}</h2>
      {(lead || aside) && (
        <div className="col-[2/-2] mt-[4svh] grid gap-y-[3svh] md:grid-cols-12 lg:grid-cols-16">
          {lead && (
            <p
              className={`min-w-0 px-(--v2-pad) md:col-[1/span_6] lg:col-[1/span_7] ${BODY}`}
            >
              {lead}
            </p>
          )}
          {aside && (
            <p
              className={`min-w-0 px-(--v2-pad) md:col-[7/span_6] lg:col-[9/span_7] ${BODY}`}
            >
              {aside}
            </p>
          )}
        </div>
      )}
      <ul className="col-[2/-2] mt-[7svh] grid gap-y-[6svh] md:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title} className="min-w-0 px-(--v2-pad)">
            <h3 className="text-heading max-w-[16ch] wrap-break-word">
              {item.title}
            </h3>
            <p className={`mt-4 ${BODY}`}>{item.body}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

type ValuesCellsProps = {
  label: string;
  lead: string;
  /** Beside the photo; none on À propos since 2 December 2026. */
  aside?: string;
  items: { title: string; body: string }[];
  /** The photograph beside the second paragraph. */
  image: string | StaticImageData;
  /**
   * A trial (2 December 2026, /v2/values): the cards in two staggered
   * columns, cells 9–12 and 13–16 on a desktop, the second two rows lower,
   * filling the middle the single column on cells 13–16 left empty; each
   * card numbered, and a link to its page (an arrow) when `hrefs` gives one.
   */
  staggered?: boolean;
  /** One page a card, in the cards' order. */
  hrefs?: string[];
  /**
   * A trial (2 December 2026, /v2/values?c=1): a clearer left — the first
   * paragraph a size up (heading), the photo right under it rather than at
   * the screen's foot, the second paragraph beside the photo.
   */
  tidyLeft?: boolean;
};

/**
 * "Ce que nous faisons" (30 November 2026), the old À propos's values
 * section (AboutValuesSection) brought onto the 16 / 12 / 4 grid: on the
 * left, held under the navbar while the page scrolls (sticky), the label,
 * the first paragraph and, at the foot, a photograph with the second
 * paragraph beside it; on the right the four services as sky cards, 3/4,
 * a row apart, scrolling past.
 *
 *   desktop  left cells 1–7 (the photo 3 cells by 3 rows); cards cells
 *            13–16, 4 cells by 4 rows
 *   tablet   left cells 1–6; cards cells 9–12
 *   phone    stacked, nothing sticky; cards the 4 cells by 3 rows
 *
 * The cards are boxes set inside their cells by the padding, like every
 * card on the site; the section draws the frame only (no cells), so no
 * rule crosses the sticky text.
 */
export function ValuesCells({
  label,
  lead,
  aside,
  items,
  image,
  staggered = false,
  hrefs,
  tidyLeft = false,
}: ValuesCellsProps) {
  const card = (
    item: { title: string; body: string },
    index: number,
    extra = "",
  ) => {
    const href = hrefs?.[index];
    const inner = (
      <div className="flex h-full flex-col justify-between bg-sky p-(--v2-pad)">
        <div>
          {staggered && (
            <p className="text-title text-cream" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </p>
          )}
          <h3
            className={`text-heading max-w-[16ch] wrap-break-word ${staggered ? "mt-[2svh]" : ""}`}
          >
            {item.title}
          </h3>
        </div>
        <div className="flex items-end justify-between gap-4">
          <p className="text-body-small text-pretty">{item.body}</p>
          {href && (
            <span
              aria-hidden
              className="text-button shrink-0 transition-transform duration-500 group-hover:translate-x-1.5"
            >
              &rarr;
            </span>
          )}
        </div>
      </div>
    );
    return (
      <li
        key={item.title}
        className={`h-[calc(var(--s-cell-h)*3)] p-(--v2-pad) md:h-[calc(var(--s-cell-h)*4)] ${extra}`}
      >
        {href ? (
          <Link href={href} className="group block h-full">
            {inner}
          </Link>
        ) : (
          inner
        )}
      </li>
    );
  };

  return (
    <section className="relative w-full bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        subdivide={2}
        cells={false}
        readout={false}
        bands={false}
      />
      <div
        // The section spacing (2 December 2026: a whole row on a phone).
        className="relative grid py-(--space-section)"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        {/* The left: sticky from a tablet up, one screen under the navbar's
            band, the photo at its foot. */}
        <div className="col-[2/span_4] min-w-0 md:col-[2/span_6] md:row-[1] lg:col-[2/span_7]">
          <div
            // Option C: as tall as its content (2 December 2026). A screen
            // tall, its empty foot met the last card first and the text and
            // photo left while card 04 was still coming up.
            className={`flex flex-col gap-[5svh] md:sticky md:top-[calc(var(--grid-band)+var(--announcement-h,0px))] ${tidyLeft ? "justify-start md:pb-(--v2-pad)" : "justify-between md:h-[calc(100svh-var(--grid-band)-var(--announcement-h,0px)-var(--s-cell-h))]"}`}
          >
            <div className="px-(--v2-pad) md:pt-[4svh]">
              {/* The mark before the label, as every section's (2 December
                  2026, the designer). */}
              <h2 className={`${LABEL} flex items-baseline gap-2`}>
                <LabelMark />
                {label}
              </h2>
              <p
                className={
                  tidyLeft
                    ? "text-heading mt-[3svh] max-w-[30ch] text-pretty"
                    : `mt-[3svh] max-w-[46ch] ${BODY}`
                }
              >
                {lead}
              </p>
            </div>
            <div className="grid grid-cols-4 items-end md:grid-cols-6 lg:grid-cols-7">
              {/* On a phone the photo across the four cells and the aside
                  under it (1 December 2026: side by side, the text was
                  three words a line). */}
              <div className="col-span-4 h-[calc(var(--s-cell-h)*3)] p-(--v2-pad) md:col-span-3 md:h-[calc(var(--s-cell-h)*3)]">
                <div className="relative h-full overflow-hidden">
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover"
                  />
                </div>
              </div>
              {aside && (
                <p
                  className={`col-span-4 min-w-0 px-(--v2-pad) pb-(--v2-pad) md:col-span-3 lg:col-span-4 ${BODY}`}
                >
                  {aside}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* The cards: a row apart, scrolling past the left. */}
        {staggered ? (
          <>
            {/* Two columns from a desktop up, the second two rows lower;
                one column on a tablet, stacked on a phone. */}
            <ul className="col-[2/span_4] mt-(--space-block) flex min-w-0 flex-col gap-(--space-block) md:col-[10/span_4] md:row-[1] md:mt-0 md:gap-(--s-cell-h) lg:col-[10/span_4]">
              {/* The even ones go to the second column on a desktop. */}
              {items.map((item, index) =>
                card(item, index, index % 2 ? "lg:hidden" : ""),
              )}
            </ul>
            <ul className="hidden min-w-0 flex-col gap-(--s-cell-h) lg:col-[14/span_4] lg:row-[1] lg:mt-[calc(var(--s-cell-h)*2)] lg:flex">
              {items.map((item, index) =>
                index % 2 ? card(item, index) : null,
              )}
            </ul>
          </>
        ) : (
          <ul className="col-[2/span_4] mt-(--space-block) flex min-w-0 flex-col gap-(--space-block) md:col-[10/span_4] md:row-[1] md:mt-0 md:gap-(--s-cell-h) lg:col-[14/span_4]">
            {items.map((item, index) => card(item, index))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** The order the facts appear in; the words are in the dictionaries. */
const FACT_KEYS = [
  "based",
  "cookFor",
  "services",
  "deliveryArea",
  "leadTime",
  "diets",
  "languages",
] as const;

/**
 * The practical answers: the label and headline on the left half, the facts
 * as a ruled list on the right half. Plain text, readable to a search engine
 * as well as to somebody deciding whether to send an enquiry.
 */
export function FactsCells({ copy }: { copy: Dictionary["about"]["facts"] }) {
  return (
    <Frame>
      <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_7]">
        <h2 className={LABEL}>{copy.label}</h2>
        <p className="text-headline mt-[3svh] max-w-full wrap-break-word">
          {copy.headline}
        </p>
      </div>
      <dl className="col-[2/span_4] mt-[6svh] min-w-0 px-(--v2-pad) md:col-[2/span_12] lg:col-[10/span_8] lg:mt-0">
        {FACT_KEYS.map((key) => (
          <div
            key={key}
            className="grid gap-y-1 border-t border-sky py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-x-6"
          >
            <dt className={LABEL}>{copy.terms[key]}</dt>
            <dd className="text-body-small">{copy.values[key]}</dd>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

const CTA_LINKS = [
  { key: "events", href: routes.events },
  { key: "delivery", href: routes.shop },
  { key: "contact", href: routes.contact },
] as const;

/**
 * The sky band closing the page, on the grid: cream rules on sky, the
 * headline over the left half and a half more, the body and the three ways
 * in under it. The footer after it is cream and carries its own large type,
 * so this one inverts rather than stacking a second cream headline.
 */
export function CtaCells({ copy }: { copy: Dictionary["about"]["cta"] }) {
  return (
    // Smaller (2 December 2026, the designer): the title size, not the
    // headline's, and less air round it.
    <Frame theme="sky" compact>
      <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_10] lg:col-[2/span_11]">
        <h2 className="text-title max-w-[24ch] wrap-break-word">
          {copy.headline}
        </h2>
        <p className={`mt-[3svh] max-w-[42ch] ${BODY}`}>{copy.body}</p>
        <div className="mt-[3svh] flex flex-wrap gap-3">
          {CTA_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group inline-block border border-cream bg-cream px-3 py-2.5 transition-colors duration-500 hover:bg-sky"
            >
              <span className="text-button inline-flex items-center gap-2">
                {copy.links[link.key]}
                <span
                  className="transition-transform duration-500 group-hover:translate-x-1.5"
                  aria-hidden
                >
                  &rarr;
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </Frame>
  );
}
