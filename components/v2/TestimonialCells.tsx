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
  /** The first card: words only, no box (2 December 2026, the designer). */
  title: string;
  lead: string;
  prevLabel: string;
  nextLabel: string;
};

/**
 * How far a swipe must go, as a share of a card, to move to the next one
 * (28 November 2026): snapping to the nearest card asked for half a card, so
 * an ordinary swipe sprang back and only a flick worked.
 */
const SWIPE_THRESHOLD = 0.12;

/**
 * Customer reviews on the 16 / 12 / 4 grid, as a carousel (redesigned 2
 * December 2026 after the designer's Figma).
 *
 * The first card is words only — the section's title and a line — and moves
 * with the reviews, so the strip has a start and an end (it was endless; the
 * title would have come back between two reviews). Then the reviews: sky
 * rectangles standing upright, like every box on the site — 4 cells wide and
 * 4 rows tall from a tablet up (the cells are 3:4, so a 3:4 portrait), 3 by 3
 * on a phone so the next card shows at the edge. Drag and swipe with
 * inertia, every throw ending on a whole card; arrows in the margins from a
 * tablet up, when the cards overflow.
 *
 *   row 1        the label
 *   rows 2–(-2)  the strip
 *   last row     empty, inside the section's rule
 *
 * Renders nothing without a review. Written from the Studio ("Avis
 * clients").
 */
export function TestimonialCells({
  items,
  label,
  title,
  lead,
  prevLabel,
  nextLabel,
}: TestimonialCellsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [overflows, setOverflows] = useState(false);
  // Which ends the strip is at: the arrow toward an end it has reached
  // hides (2 December 2026, the designer: a ← at the very start).
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const stepRef = useRef<(direction: -1 | 1) => void>(() => {});

  useGSAP(
    () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport || items.length === 0) return;

      let cancelled = false;
      let draggable: DraggableInstance | null = null;
      // Where the strip rested when the finger came down.
      let pressX = 0;

      const cardWidth = () =>
        track.querySelector<HTMLElement>("li")?.offsetWidth ?? 1;
      const minX = () => Math.min(0, viewport.clientWidth - track.scrollWidth);
      const clampX = (value: number) => gsap.utils.clamp(minX(), 0, value);
      const currentX = () => Number(gsap.getProperty(track, "x") ?? 0);
      /** Read where the strip is against its two ends. */
      const updateEnds = () => {
        const x = currentX();
        setAtStart(x >= -1);
        setAtEnd(x <= minX() + 1);
      };

      const setup = () => {
        const does = minX() < -1;
        setOverflows(does);
        draggable?.applyBounds({ minX: minX(), maxX: 0 });
        if (does) draggable?.enable();
        else draggable?.disable();
        // Back onto a whole card after a resize.
        gsap.set(track, {
          x: clampX(Math.round(currentX() / cardWidth()) * cardWidth()),
        });
        updateEnds();
      };

      stepRef.current = (direction) => {
        const target = Math.round(currentX() / cardWidth()) * cardWidth();
        gsap.to(track, {
          x: clampX(target - direction * cardWidth()),
          duration: 0.6,
          ease: "power2.out",
          onComplete: updateEnds,
        });
      };

      loadDraggable().then((Draggable) => {
        if (cancelled) return;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        draggable = Draggable.create(track, {
          type: "x",
          trigger: viewport,
          bounds: { minX: minX(), maxX: 0 },
          edgeResistance: 0.85,
          inertia: !reduceMotion,
          allowNativeTouchScrolling: true,
          cursor: "grab",
          activeCursor: "grabbing",
          // Every throw ends on a whole card; a short swipe past
          // SWIPE_THRESHOLD still moves one card its way.
          snap: {
            x: (value: number) => {
              const width = cardWidth();
              const start = Math.round(pressX / width) * width;
              const delta = value - pressX;
              if (Math.abs(delta) < width * SWIPE_THRESHOLD)
                return clampX(start);
              const landing = Math.round(value / width) * width;
              return clampX(
                landing === start ? start + Math.sign(delta) * width : landing,
              );
            },
          },
          onPress: () => {
            pressX = currentX();
            viewport.setAttribute("data-dragging", "");
          },
          onRelease: () => viewport.removeAttribute("data-dragging"),
          onDragEnd: updateEnds,
          onThrowComplete: updateEnds,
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

  const BUTTON =
    "text-button px-3 py-2.5 transition-colors duration-500 hover:bg-sky/30";
  const CARD =
    "relative h-full w-[calc(var(--s-cell-w)*3)] shrink-0 p-(--v2-pad) select-none md:w-[calc(var(--s-cell-w)*4)]";

  return (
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
        // The label's row and the empty last one at the section spacing (2
        // December 2026), the cards' rows whole cells.
        className="relative grid [--inner:3] md:[--inner:4]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows:
            "var(--space-head) repeat(var(--inner), var(--s-cell-h)) var(--space-section)",
        }}
      >
        {/* One block for the grid over the label row and the strip. */}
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
          <p className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </p>
        </div>

        {/* The arrows in the page's margins, from a tablet up. */}
        {overflows && (
          <>
            <div
              className={cn(
                "col-[1] row-[2/-2] hidden items-center justify-center transition-opacity duration-300 md:flex",
                atStart && "pointer-events-none opacity-0",
              )}
              aria-hidden={atStart || undefined}
            >
              <button
                type="button"
                tabIndex={atStart ? -1 : undefined}
                onClick={() => stepRef.current(-1)}
                aria-label={prevLabel}
                className={cn(BUTTON, "border border-sky bg-cream")}
              >
                ←
              </button>
            </div>
            <div
              className={cn(
                "col-[-2/-1] row-[2/-2] hidden items-center justify-center transition-opacity duration-300 md:flex",
                atEnd && "pointer-events-none opacity-0",
              )}
              aria-hidden={atEnd || undefined}
            >
              <button
                type="button"
                tabIndex={atEnd ? -1 : undefined}
                onClick={() => stepRef.current(1)}
                aria-label={nextLabel}
                className={cn(BUTTON, "border border-sky bg-cream")}
              >
                →
              </button>
            </div>
          </>
        )}

        <div
          ref={viewportRef}
          data-grid-hole
          className={cn(
            "relative col-[2/span_4] row-[2/-2] min-w-0 overflow-hidden md:col-[2/span_12] lg:col-[2/span_16]",
            overflows && "drag-carousel",
          )}
          style={{ touchAction: "pan-y" }}
        >
          <ul
            ref={trackRef}
            className="flex h-full w-max will-change-transform"
          >
            {/* The first card: the title and a line, no box. */}
            <li className={CARD}>
              <div className="flex h-full flex-col py-(--v2-pad)">
                <h2 id="testimonials-title" className="text-heading">
                  {title}
                </h2>
                <p className="text-body-small mt-4 max-w-[30ch]">{lead}</p>
              </div>
            </li>
            {items.map((item) => (
              <li key={item.id} className={CARD}>
                <figure className="flex h-full flex-col justify-between gap-4 overflow-hidden bg-sky p-(--v2-pad)">
                  <blockquote className="text-body-small min-h-0 overflow-hidden text-pretty">
                    « {item.quote} »
                  </blockquote>
                  <figcaption className="flex min-w-0 flex-col gap-1">
                    <span className="text-label">{item.name}</span>
                    {item.company && (
                      <span className="text-body-small truncate opacity-70">
                        {item.company}
                      </span>
                    )}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
