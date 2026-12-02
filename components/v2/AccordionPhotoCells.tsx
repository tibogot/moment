"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";

type AccordionPhotoCellsProps = {
  /** The section's small label above the headline: « Nos valeurs ». */
  label?: string;
  headline: string;
  /** A sentence under the headline; none on À propos (2 December 2026). */
  body?: string;
  cta: { label: string; href: string };
  items: { title: string; body: string }[];
  image: StaticImageData | string;
};

/**
 * A statement and a call, then a photograph on the left and a one-open
 * accordion on the right (2 December 2026, the designer's Figma, for the
 * À propos page) — on the 16 / 12 / 4 grid.
 *
 *   desktop  headline, text, button on cells 1–8; under them the photo on
 *            cells 1–5 (a 3:4 portrait: the cells are 3:4), the accordion on
 *            cells 9–15
 *   tablet   the same on 12: photo 1–5, accordion 7–12
 *   phone    stacked: the photo on the 4 cells, the accordion under it
 *
 * The first item opens on arrival; opening one closes the other.
 */
export function AccordionPhotoCells({
  label,
  headline,
  body,
  cta,
  items,
  image,
}: AccordionPhotoCellsProps) {
  const [open, setOpen] = useState(0);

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
        className="relative grid py-(--space-section) md:pt-[10svh] md:pb-[12svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_8] lg:col-[2/span_8]">
          {label && (
            <p className="text-label mb-6 flex items-baseline gap-2">
              <LabelMark />
              {label}
            </p>
          )}
          <h2 className="text-title max-w-[22ch]">{headline}</h2>
          {body && (
            <p className="text-body mt-6 max-w-[42ch] text-pretty">{body}</p>
          )}
          <Link
            href={cta.href}
            className="group mt-8 inline-block border border-sky px-3 py-2.5 cta-slide"
          >
            <span className="text-button inline-flex items-center gap-2">
              {cta.label}
              <span
                aria-hidden
                className="transition-transform duration-500 group-hover:translate-x-1.5"
              >
                &rarr;
              </span>
            </span>
          </Link>
        </div>

        <div className="col-[2/span_4] mt-(--space-block) min-w-0 px-(--v2-pad) md:col-[2/span_5] md:mt-[8svh] lg:col-[2/span_5]">
          <div className="relative aspect-3/4 overflow-hidden bg-sky/20">
            <Image
              src={image}
              alt=""
              fill
              sizes="(max-width: 768px) 90vw, 32vw"
              className="object-cover"
            />
          </div>
        </div>

        <ul className="col-[2/span_4] mt-[6svh] min-w-0 self-start px-(--v2-pad) md:col-[8/span_6] md:mt-[8svh] lg:col-[10/span_7]">
          {items.map((item, index) => {
            const isOpen = open === index;
            const panel = `accordion-photo-${index}`;
            return (
              <li key={item.title} className="border-b border-sky">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="text-heading">{item.title}</span>
                  <span aria-hidden className="text-button shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                <div
                  id={panel}
                  className="grid transition-[grid-template-rows] duration-500 ease-out"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="text-body max-w-[46ch] pb-6 text-pretty">
                      {item.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
