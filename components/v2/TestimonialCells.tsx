"use client";

import { useGSAP } from "@gsap/react";
import { useRef, useState } from "react";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { gsap } from "@/lib/gsap";
import { loadDraggable, type DraggableInstance } from "@/lib/gsap/draggable";
import { cn } from "@/lib/utils";

export type TestimonialItem = {
  id: string;
  /** Already in the page's language (resolved on the server). */
  quote: string;
  name: string;
  company: string | null;
};

type TestimonialCellsProps = {
  items: TestimonialItem[];
  label: string;
  prevLabel: string;
  nextLabel: string;
};

/** Copies of the list in the track: the real one in the middle. */
const COPIES = 3;
/**
 * How far a swipe must go, as a share of a card, to move to the next review
 * (28 November 2026). Snapping to the nearest card asked for half a card —
 * on a phone, where a card is the screen's width, half the screen — so an
 * ordinary swipe sprang back and only a flick worked.
 */
const SWIPE_THRESHOLD = 0.12;

/**
 * Customer reviews on the 16 / 12 / 4 grid, as an endless carousel — a first
 * version, to be redesigned (26 November 2026). Written from the Studio
 * ("Avis clients").
 *
 * The feel of the home's product carousel (ProductCarouselCells) — drag and
 * swipe with inertia, arrows from a tablet up, every throw ending on a whole
 * card so its edges fall on grid lines — except that it never ends: past the
 * last review comes the first again, both ways. Nothing moves on its own.
 *
 * How: the list is rendered three times; Draggable moves an invisible proxy,
 * and the track follows the proxy's x wrapped into the middle copy's range,
 * so the strip always has cards on both sides. The two outer copies are
 * hidden from assistive tech — a screen reader reads each review once.
 *
 * When the reviews do not fill the strip (three cards on a desktop where four
 * fit), there is nothing to loop: one copy, no drag, no arrows — otherwise the
 * same review would sit next to itself.
 *
 *   row 1     the label (the arrows in the margins, beside the cards)
 *   rows 2–   the cards, 4 cells wide, the same columns as the offer cards
 *             under them (OfferCards). Two rows tall on a phone and from
 *             1280px (30 November 2026: at 4 rows a review of a line or two
 *             left the card mostly empty; 3 rows made the desktop cards
 *             exactly square); three between, where the cells are too short
 *             for four lines of review in two. Four in view on a
 *             desktop, three on a tablet, one on a phone — where the arrows
 *             show too, since no cut card hints at the next one.
 *
 *   last row  empty, inside the section's rule (30 November 2026): the
 *             empty row used to follow the rule, which then ran 18px under
 *             the cards while the label had a row above it.
 *
 * Renders nothing without a review. The cards move, so they draw their own
 * framed box, inset by the padding; the label row and the strip are one
 * `data-grid-hole`, so no grid rule runs between them.
 */
export function TestimonialCells({
  items,
  label,
  prevLabel,
  nextLabel,
}: TestimonialCellsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const proxyRef = useRef<HTMLDivElement>(null);
  // Decided after measuring: do the reviews overflow the strip?
  const [loops, setLoops] = useState(false);
  const stepRef = useRef<(direction: -1 | 1) => void>(() => {});

  useGSAP(
    () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      const proxy = proxyRef.current;
      if (!track || !viewport || !proxy || items.length === 0) return;

      let cancelled = false;
      let draggable: DraggableInstance | null = null;
      // Where the proxy rested when the finger came down.
      let pressX = 0;

      const cardWidth = () =>
        track.querySelector<HTMLElement>("li")?.offsetWidth ?? 1;
      /** Width of one copy of the list. */
      const setWidth = () => cardWidth() * items.length;
      const overflows = () => setWidth() > viewport.clientWidth + 1;

      // The track sits on the middle copy: x in [-2W, -W).
      const place = () => {
        const w = setWidth();
        const x = Number(gsap.getProperty(proxy, "x") ?? 0);
        gsap.set(track, { x: gsap.utils.wrap(-2 * w, -w, x - w) });
      };

      const setup = () => {
        const shouldLoop = overflows();
        setLoops(shouldLoop);
        if (!shouldLoop) {
          draggable?.disable();
          gsap.set(track, { x: 0 });
          return;
        }
        draggable?.enable();
        // Back onto a whole card after a resize.
        const x = Number(gsap.getProperty(proxy, "x") ?? 0);
        gsap.set(proxy, { x: Math.round(x / cardWidth()) * cardWidth() });
        place();
      };

      stepRef.current = (direction) => {
        const x = Number(gsap.getProperty(proxy, "x") ?? 0);
        const target = Math.round(x / cardWidth()) * cardWidth();
        gsap.to(proxy, {
          x: target - direction * cardWidth(),
          duration: 0.6,
          ease: "power2.out",
          onUpdate: place,
        });
      };

      gsap.set(proxy, { x: 0 });

      loadDraggable().then((Draggable) => {
        if (cancelled) return;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        draggable = Draggable.create(proxy, {
          type: "x",
          trigger: viewport,
          inertia: !reduceMotion,
          allowNativeTouchScrolling: true,
          cursor: "grab",
          activeCursor: "grabbing",
          // No bounds: it loops. Every throw ends on a whole card. A throw
          // keeps its momentum, as in the product carousels — `value` is
          // where the inertia would carry the strip — and lands on the
          // nearest card there; a short swipe past SWIPE_THRESHOLD still
          // moves one review its way rather than springing back. (Capped at
          // one review a swipe, 28 November 2026, it read as a magnet.)
          snap: {
            x: (value: number) => {
              const width = cardWidth();
              const start = Math.round(pressX / width) * width;
              const delta = value - pressX;
              if (Math.abs(delta) < width * SWIPE_THRESHOLD) return start;
              const landing = Math.round(value / width) * width;
              return landing === start
                ? start + Math.sign(delta) * width
                : landing;
            },
          },
          onDrag: place,
          onThrowUpdate: place,
          onPress: () => {
            pressX = Number(gsap.getProperty(proxy, "x") ?? 0);
            viewport.setAttribute("data-dragging", "");
          },
          onRelease: () => viewport.removeAttribute("data-dragging"),
        })[0];
        setup();
      });

      const observer = new ResizeObserver(setup);
      observer.observe(viewport);
      return () => {
        cancelled = true;
        observer.disconnect();
        draggable?.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    },
    { scope: viewportRef, dependencies: [items.length] },
  );

  if (items.length === 0) return null;

  const LABEL = "text-label";
  const BUTTON =
    "text-button px-3 py-2.5 transition-colors duration-500 hover:bg-sky/30";

  // Three copies when it loops, so there are always cards on both sides.
  const copies = loops ? COPIES : 1;

  return (
    <>
      <section
        aria-labelledby="testimonials-title"
        className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream"
      >
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          readout={false}
          subdivide={2}
          linesOnTop
        />
        <div
          className="relative grid [--rows:4] md:[--rows:5] xl:[--rows:4]"
          style={{
            gridTemplateColumns: "var(--s-grid-columns)",
            gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
          }}
        >
          {/* One block for the grid over the label row and the reviews: the
            boxes are framed on their own (as in the product carousels). */}
          <div
            aria-hidden
            data-grid-hole
            className="pointer-events-none col-[2/span_4] row-[1/-1] md:col-[2/span_12] lg:col-[2/span_16]"
          />
          {/* Row 1: the label. */}
          <div
            data-grid-hole
            className="col-[2/span_4] row-[1] flex min-w-0 items-end p-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_16]"
          >
            <h2
              id="testimonials-title"
              className={cn(LABEL, "flex items-baseline gap-2")}
            >
              <LabelMark />
              {label}
            </h2>
          </div>

          {/* The arrows in the page's margins, level with the middle of the
              reviews — as in the product carousels (29 November 2026). From a
              tablet up; a phone swipes. */}
          {loops && (
            <>
              <div className="col-[1] row-[2/-2] hidden items-center justify-center md:flex">
                <button
                  type="button"
                  onClick={() => stepRef.current(-1)}
                  aria-label={prevLabel}
                  className={cn(BUTTON, "border border-sky bg-cream")}
                >
                  ←
                </button>
              </div>
              <div className="col-[-2/-1] row-[2/-2] hidden items-center justify-center md:flex">
                <button
                  type="button"
                  onClick={() => stepRef.current(1)}
                  aria-label={nextLabel}
                  className={cn(BUTTON, "border border-sky bg-cream")}
                >
                  →
                </button>
              </div>
            </>
          )}

          {/* The strip the cards run in: rows 2 to the one before last, the
              full width. */}
          <div
            ref={viewportRef}
            data-grid-hole
            className={cn(
              "relative col-[2/span_4] row-[2/-2] min-w-0 overflow-hidden md:col-[2/span_12] lg:col-[2/span_16]",
              loops && "drag-carousel",
            )}
            style={{ touchAction: "pan-y" }}
          >
            {/* What Draggable actually moves; the track follows it, wrapped. */}
            <div
              ref={proxyRef}
              aria-hidden
              className="pointer-events-none absolute inset-0"
            />
            <ul
              ref={trackRef}
              className="flex h-full w-max will-change-transform"
            >
              {Array.from({ length: copies }, (_, copy) =>
                items.map((item) => {
                  // The middle copy is the real list; the others are filler.
                  const isReal = copies === 1 || copy === 1;
                  return (
                    <li
                      key={`${copy}-${item.id}`}
                      aria-hidden={isReal ? undefined : true}
                      className="relative h-full w-[calc(var(--s-cell-w)*4)] shrink-0 p-(--v2-pad) select-none"
                    >
                      {/* A framed box set inside its cells by the padding,
                          like the product cards (29 November 2026): a
                          padding-wide gap between two reviews. */}
                      <figure className="flex h-full flex-col justify-between border border-sky bg-sky p-(--v2-pad)">
                        <blockquote className="text-body line-clamp-4 min-h-0 md:line-clamp-6 xl:line-clamp-4 text-pretty">
                          « {item.quote} »
                        </blockquote>
                        {/* The name and the company on one line (30
                          November 2026), so four lines of review still fit a
                          card two rows tall. */}
                        <figcaption className="flex min-w-0 items-baseline gap-2">
                          <span className="text-label shrink-0">{item.name}</span>
                          {item.company && (
                            <span className="text-body-small truncate opacity-70">
                              {item.company}
                            </span>
                          )}
                        </figcaption>
                      </figure>
                    </li>
                  );
                }),
              )}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
