"use client";

import { useEffect, useRef } from "react";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import type { Drink } from "@/components/v2/DrinkCarouselCells";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type DrinkTickerCellsProps = {
  /**
   * The small label with the sky mark, a heading and a lead on two rows.
   * Left out (1 December 2026, the coffee page: a text section above says
   * it), the section is the cards alone.
   */
  label?: string;
  heading?: string;
  lead?: string;
  drinks: Drink[];
  /**
   * "photos" (1 December 2026, a third trial): the photographs alone, each
   * filling its rectangle edge to edge, no card, no text; the name is the
   * photo's alt. "cards", the default: sky cards with the name and line.
   */
  variant?: "cards" | "photos";
};

/** Pixels a second the strip drifts at rest. */
const DRIFT = 45;

/**
 * The drinks as a ticker (1 December 2026, a trial under the carousel on the
 * coffee page, to compare): the cards run on in a loop, right to left, and
 * answer the mouse —
 *
 *   hover     the strip slows almost to a stop, the card under the pointer
 *             turns cream and its photo comes forward
 *   drag      the strip follows the hand (mouse or finger) and is thrown on
 *             with the release's speed, then settles back to its drift
 *   scroll    scrolling the page pushes it along, faster with a faster
 *             scroll, back the other way when scrolling up
 *
 * Sky cards with black type (the carousel's are cream, framed), 3 cells
 * wide, a padding apart; the header on the grid as the carousel's. With
 * reduced motion it stays still and only moves by hand.
 */
export function DrinkTickerCells({
  label,
  heading,
  lead,
  drinks,
  variant = "cards",
}: DrinkTickerCellsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || drinks.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // The list is rendered twice; one copy's width is the loop.
    const loopWidth = () => track.scrollWidth / 2;
    const wrap = (value: number) => {
      const width = loopWidth();
      return width > 0 ? gsap.utils.wrap(-width, 0, value) : 0;
    };
    const setX = gsap.quickSetter(track, "x", "px");

    let x = 0;
    /** Rest speed multiplier: 1, near 0 under the pointer. */
    const rest = { speed: reduceMotion ? 0 : 1 };
    /** Extra speed from a throw or a scroll, in px/s, decaying to 0. */
    let push = 0;
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let dragVelocity = 0;
    let lastScrollY = window.scrollY;

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      if (!dragging) {
        x -= (DRIFT * rest.speed + push) * dt;
        // The push fades in about a second.
        push *= Math.pow(0.04, dt);
        if (Math.abs(push) < 1) push = 0;
      }
      x = wrap(x);
      setX(x);
    };
    gsap.ticker.add(tick);

    const onEnter = () => {
      if (!reduceMotion)
        gsap.to(rest, { speed: 0.08, duration: 0.8, ease: "power2.out" });
    };
    const onLeave = () => {
      if (!reduceMotion)
        gsap.to(rest, { speed: 1, duration: 1.2, ease: "power2.inOut" });
    };

    const onDown = (event: PointerEvent) => {
      dragging = true;
      push = 0;
      lastPointerX = event.clientX;
      lastPointerTime = performance.now();
      dragVelocity = 0;
      viewport.setPointerCapture(event.pointerId);
      viewport.setAttribute("data-dragging", "");
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const delta = event.clientX - lastPointerX;
      x += delta;
      const elapsed = Math.max(now - lastPointerTime, 1) / 1000;
      // Smoothed, in px/s, positive to the right.
      dragVelocity = dragVelocity * 0.6 + (delta / elapsed) * 0.4;
      lastPointerX = event.clientX;
      lastPointerTime = now;
    };
    const onUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      viewport.releasePointerCapture(event.pointerId);
      viewport.removeAttribute("data-dragging");
      // Thrown on: the drift runs leftwards, so a throw right is negative.
      push = gsap.utils.clamp(-2500, 2500, -dragVelocity);
    };

    const onScroll = () => {
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (reduceMotion) return;
      push = gsap.utils.clamp(-1800, 1800, push + delta * 6);
    };

    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    viewport.addEventListener("pointerdown", onDown);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerup", onUp);
    viewport.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(rest);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      viewport.removeEventListener("pointerdown", onDown);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerup", onUp);
      viewport.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, [drinks.length]);

  if (drinks.length === 0) return null;
  const header = Boolean(label && heading);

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
        className={cn(
          "relative grid",
          // The photos at the carousel's card size (1 December 2026): 4
          // cells by 4 rows, 3 by 3 on a phone.
          variant === "photos"
            ? header
              ? "[--rows:5] md:[--rows:6]"
              : "[--rows:3] md:[--rows:4]"
            : header
              ? "[--rows:5]"
              : "[--rows:3]",
        )}
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--rows), var(--s-cell-h))",
        }}
      >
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

        {/* Inside the frame, cells 1 to the last: in the margins the
            frame's lines crossed the moving cards. */}
        <div
          ref={viewportRef}
          data-grid-hole
          className={cn(
            "relative col-[2/-2] min-w-0 cursor-grab touch-pan-y overflow-hidden select-none data-dragging:cursor-grabbing",
            header ? "row-[3/-1]" : "row-[1/-1]",
          )}
        >
          <ul
            ref={trackRef}
            className="flex h-full w-max will-change-transform"
          >
            {[0, 1].map((copy) =>
              drinks.map((drink) => (
                <li
                  key={`${copy}-${drink.name}`}
                  aria-hidden={copy === 1 || undefined}
                  className={cn(
                    "group h-full w-[calc(var(--s-cell-w)*3)] shrink-0 p-(--v2-pad)",
                    variant === "photos" && "md:w-[calc(var(--s-cell-w)*4)]",
                  )}
                >
                  {variant === "photos" ? (
                    <div className="relative h-full w-full overflow-hidden">
                      <Image
                        src={drink.image}
                        alt={copy === 0 ? drink.name : ""}
                        fill
                        sizes="(max-width: 768px) 75vw, 20vw"
                        draggable={false}
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full flex-col bg-sky transition-colors duration-500 group-hover:bg-cream group-hover:outline group-hover:outline-sky">
                      <div className="min-h-0 flex-1 p-(--v2-pad)">
                        <div className="relative h-full w-full overflow-hidden">
                          <Image
                            src={drink.image}
                            alt=""
                            fill
                            sizes="(max-width: 768px) 75vw, 20vw"
                            draggable={false}
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                          />
                        </div>
                      </div>
                      <div className="shrink-0 px-(--v2-pad) pb-(--v2-pad)">
                        <h3 className="text-card-title">{drink.name}</h3>
                        <p className="text-card-meta mt-1 line-clamp-2">
                          {drink.line}
                        </p>
                      </div>
                    </div>
                  )}
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
