"use client";

import { useGSAP } from "@gsap/react";
import {
  type CSSProperties,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LocaleLink as Link } from "@/components/LocaleLink";
import type { ProductCarouselTab } from "@/components/ProductTabsCarousel";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { useDictionary } from "@/components/LocaleProvider";
import { gsap } from "@/lib/gsap";
import {
  loadDraggable,
  timeSinceDrag,
  type DraggableInstance,
} from "@/lib/gsap/draggable";
import { cn } from "@/lib/utils";
import { ProductCell } from "@/components/v2/ProductCell";

type ProductCarouselCellsProps = {
  tabs: ProductCarouselTab[];
  /**
   * One link to the whole shop. Not a "see all" per tab: each tab already
   * shows its whole category, and "see all" read as "every product".
   */
  shopLink: { href: string; label: string };
  soldOutLabel: string;
  prevLabel: string;
  nextLabel: string;
  defaultTabId?: string;
  /**
   * The carousel continues the section above (the home's intro): no rule
   * along its top, so the intro's space runs into the tabs and the first
   * rule is the one over the cards.
   */
  joined?: boolean;
  /**
   * A large title on a row of its own above the tabs, in the type of the
   * offer cards' "Pour chaque moment" (the home's second carousel, "Nos
   * collections", 27 November 2026). It is then the section's h2.
   */
  title?: string;
  /**
   * With a title (30 November 2026): the title becomes the section's small
   * label (the sky mark, as on the reviews and "Pourquoi nous"), with this
   * sentence under it and `lead` beside it — two rows instead of one large
   * word on its own.
   */
  heading?: string;
  lead?: string;
  /**
   * An empty row under the cards, inside the section's rule (30 November
   * 2026): the rule otherwise runs a padding under the boxes. The home's two
   * carousels; the product page's keeps its tight foot.
   */
  trailingRow?: boolean;
  /**
   * A line in that empty row (30 November 2026): the home's first carousel
   * puts the ordering rules there, under the products they apply to.
   */
  footnote?: ReactNode;
  /**
   * "button": the whole shop as the site's sky button (the home's two
   * carousels, 30 November 2026 — the section's main action, lost as a small
   * link beside the tabs). "link", the default: the text link (the product
   * page's "you may also like", where it is secondary).
   */
  shopLinkStyle?: "link" | "button";
};

/**
 * The home's occasion carousel on the 16 / 12 / 4 grid (25 November 2026):
 * the behaviour of ProductTabsCarousel — tabs, drag with inertia, arrows —
 * with the cards of "Nos collections" (CollectionsSection): the title large
 * on top, a rule, the image under it, rules between the cards, the sky
 * fill on hover.
 *
 * Sized in cells. The tabs, arrows and "see all" take the first row; the
 * cards the rows under it. A card is 4 cells wide on desktop (four in
 * view) and on a tablet (three), 3 on a phone (one and a third: the cut
 * card says there is more to swipe); its title takes one row, its image
 * the next three (two on a phone). The track snaps to whole cards, so at
 * rest every card edge falls on a grid line.
 *
 * The cursor: the pointing finger over the cards (they are links), the
 * closed hand only while the strip is held and dragged.
 *
 * The cards move, so they draw their own rules rather than the grid's: the
 * strip they run in is a `data-grid-hole`, and each card carries a rule on
 * its right edge and one under its title, centred on the line like the
 * grid's own.
 */
/** The section's rows by the extra ones above and below the tabs and cards. */
const ROWS = [
  "[--rows:4] md:[--rows:5]",
  "[--rows:5] md:[--rows:6]",
  "[--rows:6] md:[--rows:7]",
  "[--rows:7] md:[--rows:8]",
] as const;

export function ProductCarouselCells({
  tabs,
  shopLink,
  soldOutLabel,
  prevLabel,
  nextLabel,
  defaultTabId,
  joined = false,
  trailingRow = false,
  footnote,
  heading,
  lead,
  shopLinkStyle = "link",
  title,
}: ProductCarouselCellsProps) {
  const reactId = useId();
  const dictionary = useDictionary();
  /** Rows above the tabs: none, the title's, or the title's two. */
  const headRows = title ? (heading ? 2 : 1) : 0;
  const tabsRow = `${headRows + 1}`;
  const stripRows = `${headRows + 2} / ${trailingRow ? -2 : -1}`;
  /** An empty last row is the section spacing, not a whole cell (2 December
      2026); one holding the footnote stays a cell, for its lines of text. */
  const spacerRow = trailingRow && !footnote;
  const dietLabels = dictionary.shop.filters.tags;
  const panelId = `${reactId}-carousel`;
  const [activeId, setActiveId] = useState(
    () => defaultTabId ?? tabs[0]?.id ?? "",
  );
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  const productCount = active?.products.length ?? 0;
  const showTabs = tabs.length > 1;

  const bounds = () => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return { minX: 0, maxX: 0 };
    const overflow = track.scrollWidth - viewport.clientWidth;
    return { minX: overflow > 0 ? -overflow : 0, maxX: 0 };
  };
  const cardWidth = () =>
    trackRef.current?.querySelector<HTMLElement>("li")?.offsetWidth ?? 1;

  const syncScrollState = () => {
    const track = trackRef.current;
    if (!track) return;
    const { minX } = bounds();
    const x = Number(gsap.getProperty(track, "x") ?? 0);
    setCanScrollPrev(x < -4);
    setCanScrollNext(x > minX + 4);
  };

  useGSAP(
    () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport || productCount === 0) return;

      let cancelled = false;
      let draggable: DraggableInstance | null = null;

      const syncBounds = () => {
        const b = bounds();
        draggable?.applyBounds(b);
        // Back onto a whole card after a resize.
        const x = Number(gsap.getProperty(track, "x") ?? 0);
        const snapped = Math.round(x / cardWidth()) * cardWidth();
        gsap.set(track, { x: gsap.utils.clamp(b.minX, b.maxX, snapped) });
        syncScrollState();
      };

      gsap.set(track, { x: 0 });
      syncScrollState();

      loadDraggable().then((Draggable) => {
        if (cancelled) return;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        draggable = Draggable.create(track, {
          type: "x",
          inertia: !reduceMotion,
          dragClickables: true,
          allowNativeTouchScrolling: true,
          edgeResistance: 0.85,
          // The finger over the cards; the closed hand while held (globals.css).
          cursor: "pointer",
          activeCursor: "grabbing",
          bounds: bounds(),
          // Every throw ends on a whole card, its edges on the grid.
          snap: {
            x: (value: number) => Math.round(value / cardWidth()) * cardWidth(),
          },
          onDrag: syncScrollState,
          onThrowUpdate: syncScrollState,
          onThrowComplete: syncScrollState,
          onDragEnd: syncScrollState,
          // The closed hand over the whole strip while dragging: the links
          // inside would otherwise show their own cursor.
          onPress: () => viewport.setAttribute("data-dragging", ""),
          onRelease: () => viewport.removeAttribute("data-dragging"),
        })[0];
        syncBounds();
      });

      const observer = new ResizeObserver(syncBounds);
      observer.observe(track);
      observer.observe(viewport);
      return () => {
        cancelled = true;
        observer.disconnect();
        draggable?.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    },
    { scope: viewportRef, dependencies: [active?.id, productCount] },
  );

  if (tabs.length === 0 || !active) return null;

  const step = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const { minX } = bounds();
    const x = Number(gsap.getProperty(track, "x") ?? 0);
    gsap.to(track, {
      x: gsap.utils.clamp(minX, 0, x - direction * cardWidth()),
      duration: 0.6,
      ease: "power2.out",
      onUpdate: syncScrollState,
      onComplete: syncScrollState,
    });
  };

  const LABEL = "text-label";
  const BUTTON =
    "text-button px-3 py-2.5 transition-colors duration-500 enabled:hover:bg-sky/30 disabled:opacity-30";

  return (
    // The bottom border closes the last row of cards. Pulled up by a rule and
    // raised a layer: a section after it that opens on a rule draws that rule
    // on the same pixels (no double line); one that opens on a band (the
    // footer) leaves it showing. The section after may
    // open on a band (the footer), not a rule.
    <section className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream">
      {/* Rules over the content: the edge-to-edge images would cover the
          frame's spines at either end of the strip. */}
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        readout={false}
        subdivide={2}
        linesOnTop
        topRule={!joined}
      />
      <div
        className={cn(
          "relative grid",
          ROWS[headRows + (trailingRow && !spacerRow ? 1 : 0)],
        )}
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: spacerRow
            ? "repeat(var(--rows), var(--s-cell-h)) var(--space-section)"
            : "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
        {title && heading ? (
          <div
            data-grid-hole
            className="col-[2/span_4] row-[1/span_2] grid min-w-0 content-end gap-x-(--grid-gutter) gap-y-4 p-(--v2-pad) md:col-[2/span_12] md:grid-cols-12 lg:col-[2/span_16] lg:grid-cols-16"
          >
            <h2 className="text-label flex items-baseline gap-2 md:col-span-12 lg:col-span-16">
              <LabelMark />
              {title}
            </h2>
            <p className="text-heading max-w-full wrap-break-word md:col-span-6 lg:col-span-7">
              {heading}
            </p>
            {lead && (
              <p className="text-body text-pretty md:col-span-6 md:self-end lg:col-[9/span_7]">
                {lead}
              </p>
            )}
          </div>
        ) : (
          title && (
            <div
              data-grid-hole
              className="col-[2/span_4] row-[1] flex min-w-0 items-end p-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_16]"
            >
              <h2 className="text-title">{title}</h2>
            </div>
          )
        )}
        {/* One block for the grid over the title, the tabs and the cards (29
            November 2026): the cards are framed boxes of their own, and the
            grid's rules between the title, the tabs and them read as
            clutter. An empty element, so the rules only see one hole. */}
        <div
          aria-hidden
          data-grid-hole
          className={cn(
            "row-[1/-1]",
            "pointer-events-none col-[2/span_4] md:col-[2/span_12] lg:col-[2/span_16]",
          )}
        />
        {/* The arrows in the page's margins, either side of the cards and
            level with their middle (29 November 2026: above the carousel
            they were far from what they move). Outside the frame, so they
            cover nothing; from a tablet up, and only when there is something
            to scroll — a phone swipes, and its margins are too narrow. Centred on
            the whole card (its box), not on its photo: the box is what reads. */}
        {(canScrollPrev || canScrollNext) && (
          <>
            <div
              // Gone at the end it points to (2 December 2026, the
              // designer, as the reviews): it was greyed out.
              className={cn(
                "col-[1] hidden items-center justify-center transition-opacity duration-300 md:flex",
                !canScrollPrev && "pointer-events-none opacity-0",
              )}
              aria-hidden={!canScrollPrev || undefined}
              style={{ gridRow: stripRows }}
            >
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={!canScrollPrev}
                tabIndex={canScrollPrev ? undefined : -1}
                aria-label={prevLabel}
                className={cn(BUTTON, "border border-sky bg-cream")}
              >
                ←
              </button>
            </div>
            <div
              // Gone at the end it points to (2 December 2026, the
              // designer, as the reviews): it was greyed out.
              className={cn(
                "col-[-2/-1] hidden items-center justify-center transition-opacity duration-300 md:flex",
                !canScrollNext && "pointer-events-none opacity-0",
              )}
              aria-hidden={!canScrollNext || undefined}
              style={{ gridRow: stripRows }}
            >
              <button
                type="button"
                onClick={() => step(1)}
                disabled={!canScrollNext}
                tabIndex={canScrollNext ? undefined : -1}
                aria-label={nextLabel}
                className={cn(BUTTON, "border border-sky bg-cream")}
              >
                →
              </button>
            </div>
          </>
        )}
        {/* The tabs, the arrows and "see all": row 1, or 2 under a title. */}
        <div
          data-grid-hole
          style={{ gridRow: tabsRow }}
          className={cn(
            "col-[2/span_4] flex min-w-0 flex-col justify-end gap-3 p-(--v2-pad) md:col-[2/span_12] md:flex-row md:items-end md:justify-between lg:col-[2/span_16]",
          )}
        >
          {/* With tabs there is no visible heading, and the cards are h3s:
              a hidden h2 keeps the page outline h1 → h2 → h3. */}
          {showTabs && !title && (
            <h2 className="sr-only">{dictionary.home.moments.heading}</h2>
          )}
          {showTabs ? (
            <ul
              // One line that scrolls sideways on a phone: with the owners' four
              // collections after the moments (27 November 2026) the wrapped
              // tabs ran out of their cell.
              className="-mx-(--v2-pad) flex gap-x-5 gap-y-2 overflow-x-auto px-(--v2-pad) whitespace-nowrap [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
              role="tablist"
              aria-label={tabs.map((tab) => tab.label).join(", ")}
            >
              {tabs.map((tab) => (
                <li
                  key={tab.id}
                  role="presentation"
                  className={cn(
                    // The owners' two groups: the moments, then the
                    // collections (27 November 2026).
                    tab.startsGroup &&
                      "before:mr-5 before:inline-block before:h-[0.9em] before:w-(--grid-line) before:translate-y-[0.1em] before:bg-black/30 before:content-['']",
                  )}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab.id === active.id}
                    aria-controls={panelId}
                    id={`${reactId}-tab-${tab.id}`}
                    onClick={() => setActiveId(tab.id)}
                    className={cn(
                      "animated-underline cursor-pointer",
                      LABEL,
                      tab.id !== active.id && "opacity-50",
                    )}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <h2 className={LABEL}>{active.label}</h2>
          )}

          <div className="flex items-center gap-5">
            {/* The whole shop: the site's sky button where it is the
                section's main action, else a text link in the tabs' type. */}
            {shopLinkStyle === "button" ? (
              <Link href={shopLink.href} className="group inline-flex">
                <span className="border border-sky bg-sky px-3 py-2.5 cta-slide">
                  <span className="text-button inline-flex items-center gap-2">
                    {shopLink.label}
                    <span
                      className="transition-transform duration-500 group-hover:translate-x-1.5"
                      aria-hidden
                    >
                      &rarr;
                    </span>
                  </span>
                </span>
              </Link>
            ) : (
              <Link
                href={shopLink.href}
                className={cn("group inline-flex items-center gap-2", LABEL)}
              >
                <span className="animated-underline">{shopLink.label}</span>
                <span
                  className="transition-transform duration-500 group-hover:translate-x-1.5"
                  aria-hidden
                >
                  &rarr;
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* The strip the cards run in: rows 2 to the end, the full width. */}
        <div
          ref={viewportRef}
          id={panelId}
          role={showTabs ? "tabpanel" : undefined}
          aria-labelledby={showTabs ? `${reactId}-tab-${active.id}` : undefined}
          data-grid-hole
          style={{ gridRow: stripRows, touchAction: "pan-y" }}
          className={cn(
            "relative col-[2/span_4] min-w-0 overflow-hidden md:col-[2/span_12] lg:col-[2/span_16] drag-carousel",
          )}
        >
          <ul
            ref={trackRef}
            className="flex h-full w-max will-change-transform"
            style={
              {
                "--card-title": "max(19px, calc(var(--s-cell-h) * 0.2))",
              } as CSSProperties
            }
          >
            {active.products.map((product) => (
              <li
                key={product.id}
                className="group relative h-full w-[calc(var(--s-cell-w)*3)] shrink-0 md:w-[calc(var(--s-cell-w)*4)]"
              >
                <ProductCell
                  product={product}
                  soldOutLabel={soldOutLabel}
                  saleLabel={dictionary.product.sale}
                  dietLabels={dietLabels}
                  juiceLabel={dictionary.product.juiceLabel}
                  sizes="(max-width: 768px) 75vw, 25vw"
                  onClick={(event) => {
                    if (timeSinceDrag() < 0.15) event.preventDefault();
                  }}
                />
              </li>
            ))}
          </ul>
        </div>

        {trailingRow && footnote && (
          <div
            data-grid-hole
            className="col-[2/-2] flex min-w-0 items-center p-(--v2-pad)"
            style={{ gridRow: "-2 / -1" }}
          >
            {footnote}
          </div>
        )}
      </div>
    </section>
  );
}
