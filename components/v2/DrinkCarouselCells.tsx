"use client";

import { useGSAP } from "@gsap/react";
import { type CSSProperties, useRef, useState } from "react";
import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { gsap } from "@/lib/gsap";
import { loadDraggable, type DraggableInstance } from "@/lib/gsap/draggable";

export type Drink = {
  name: string;
  /** One line under the name: what is in the cup. */
  line: string;
  image: string | StaticImageData;
};

type DrinkCarouselCellsProps = {
  /**
   * The small label with the sky mark, a heading and a lead on two rows.
   * Left out (1 December 2026, the coffee page: a text section above says
   * it), the section is the cards alone.
   */
  label?: string;
  heading?: string;
  lead?: string;
  drinks: Drink[];
  prevLabel: string;
  nextLabel: string;
};

/**
 * What the coffee counter pours (1 December 2026, the coffee page): the
 * home's carousel on the 16 / 12 / 4 grid — the label, a heading and a lead
 * on two rows, then cards that drag with inertia, the arrows in the margins —
 * but a menu, not a shop: no price, no link, no tabs. The drinks are not
 * sold one by one; the counter is booked for an event.
 *
 * A card is 4 cells wide (3 on a phone), the name and its line in the first
 * cell and a quarter, the photo under them, framed as ProductCell's box.
 */
export function DrinkCarouselCells({
  label,
  heading,
  lead,
  drinks,
  prevLabel,
  nextLabel,
}: DrinkCarouselCellsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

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
      if (!track || !viewport || drinks.length === 0) return;

      let cancelled = false;
      let draggable: DraggableInstance | null = null;

      const syncBounds = () => {
        const b = bounds();
        draggable?.applyBounds(b);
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
          allowNativeTouchScrolling: true,
          edgeResistance: 0.85,
          cursor: "grab",
          activeCursor: "grabbing",
          bounds: bounds(),
          snap: {
            x: (value: number) => Math.round(value / cardWidth()) * cardWidth(),
          },
          onDrag: syncScrollState,
          onThrowUpdate: syncScrollState,
          onThrowComplete: syncScrollState,
          onDragEnd: syncScrollState,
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
    { scope: viewportRef, dependencies: [drinks.length] },
  );

  if (drinks.length === 0) return null;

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

  const ARROW =
    "text-button border border-sky bg-cream px-3 py-2.5 transition-colors duration-500 enabled:hover:bg-sky/30 disabled:opacity-30";
  const header = Boolean(label && heading);
  const strip = header ? "3 / -1" : "1 / -1";

  return (
    <section className="relative z-1 -mb-(--grid-line) w-full border-b border-sky bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        readout={false}
        subdivide={2}
        linesOnTop
      />
      <div
        className={
          header
            ? "relative grid [--rows:5] md:[--rows:6]"
            : "relative grid [--rows:3] md:[--rows:4]"
        }
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
        {/* The label, then the heading and the lead side by side: two rows,
            as the home's "Nos collections". */}
        {label && heading && (
          <div
            data-grid-hole
            className="col-[2/span_4] row-[1/span_2] grid min-w-0 content-end gap-x-(--grid-gutter) gap-y-4 p-(--v2-pad) md:col-[2/span_12] md:grid-cols-12 lg:col-[2/span_16] lg:grid-cols-16"
          >
            <h2 className="text-label flex items-baseline gap-2 md:col-span-12 lg:col-span-16">
              <LabelMark />
              {label}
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
        )}

        {/* One hole for the cards: they frame themselves. */}
        <div
          aria-hidden
          data-grid-hole
          className="pointer-events-none col-[2/span_4] md:col-[2/span_12] lg:col-[2/span_16]"
          style={{ gridRow: strip }}
        />

        {(canScrollPrev || canScrollNext) && (
          <>
            <div
              className="col-[1] hidden items-center justify-center md:flex"
              style={{ gridRow: strip }}
            >
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={!canScrollPrev}
                aria-label={prevLabel}
                className={ARROW}
              >
                ←
              </button>
            </div>
            <div
              className="col-[-2/-1] hidden items-center justify-center md:flex"
              style={{ gridRow: strip }}
            >
              <button
                type="button"
                onClick={() => step(1)}
                disabled={!canScrollNext}
                aria-label={nextLabel}
                className={ARROW}
              >
                →
              </button>
            </div>
          </>
        )}

        <div
          ref={viewportRef}
          data-grid-hole
          style={{ gridRow: strip, touchAction: "pan-y" }}
          className="drag-carousel relative col-[2/span_4] min-w-0 overflow-hidden md:col-[2/span_12] lg:col-[2/span_16]"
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
            {drinks.map((drink, index) => (
              <li
                key={`${index}-${drink.name}`}
                className="h-full w-[calc(var(--s-cell-w)*3)] shrink-0 p-(--v2-pad) md:w-[calc(var(--s-cell-w)*4)]"
              >
                <div className="flex h-full flex-col border border-sky bg-cream">
                  <div className="flex h-[calc(var(--s-cell-h)*0.75)] shrink-0 flex-col overflow-hidden p-(--v2-pad) md:h-[calc(var(--s-cell-h)*1.25)]">
                    <h3 className="text-card-title -mt-[0.2em] line-clamp-2 shrink-0 pt-[0.2em]">
                      {drink.name}
                    </h3>
                    <p className="text-card-meta mt-auto line-clamp-2">
                      {drink.line}
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="block h-(--grid-line) shrink-0 bg-sky"
                  />
                  <div className="min-h-0 flex-1 p-(--v2-pad)">
                    <div className="relative h-full w-full overflow-hidden">
                      <Image
                        src={drink.image}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 75vw, 25vw"
                        className="object-cover"
                        draggable={false}
                      />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
