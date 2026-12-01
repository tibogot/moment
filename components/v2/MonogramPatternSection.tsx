"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { CellGrid } from "@/components/v2/CellGrid";

/**
 * Rond Carré's tissue-paper print ("Papier de soie"), reproduced as a
 * section: a fine grid of small cells with the ( m ) monogram set in a
 * brick pattern.
 *
 * Measured on the print:
 * - cells about 31 × 46 — a 2/3 rectangle (0.67), finer than the page cells;
 * - a ( m ) covers three cells, one character centred in each, with no rule
 *   inside the three;
 * - rows go monogram row, plain row, monogram row shifted by three cells,
 *   plain row — repeating every four rows and every six columns;
 * - the pattern runs on past the frame: an edge monogram's bracket lands in
 *   the margin, while the vertical rules stop at the frame and the
 *   horizontal ones run nearly full width.
 *
 * On the site it stops at the frame instead (1 December 2026, the designer:
 * monograms cut by the frame's line read as a mistake): rules inside the
 * frame only, and only whole monograms — the margins stay empty, as on
 * every other section.
 *
 * Here, two versions (`grid`):
 * - "print": the print's own grid — 5 small cells per column of the first
 *   v2 grid (40 across on desktop, 30 on tablet, 12 on a phone at 3 per
 *   column), 2/3 cells, 20 rows. Off the site's 16 / 12 / 4 grid: 2.5 small
 *   cells per site cell.
 * - "site" (30 November 2026): on the site's grid — 3 small cells per site
 *   cell (48 / 36 / 12), so a third of a site cell and 3/4 like it; each
 *   ( m ) fills exactly one site cell, and every rule of the site is a rule
 *   of the pattern. 24 rows: 8 rows of the site.
 * Everything in --palette-line so the palette preview recolours it.
 */

const GRIDS = {
  print: {
    ratio: 2 / 3,
    rows: 20,
    // Row type 0 has its blocks on columns 2–4, 8–10…; type 2 three cells
    // further, which is what makes the brick.
    offsets: [2, 5],
    cols: "[--pat-cols:12] md:[--pat-cols:30] lg:[--pat-cols:40]",
  },
  site: {
    ratio: 3 / 4,
    rows: 24,
    // On whole site cells: 3–5, 9–11… and 0–2, 6–8…
    offsets: [3, 0],
    cols: "[--pat-cols:12] md:[--pat-cols:36] lg:[--pat-cols:48]",
  },
} as const;

type PatternGrid = keyof typeof GRIDS;

type Measure = { width: number; left: number; cell: number; cols: number };

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Which three-cell block a column belongs to in a monogram row, or null:
 * blocks start every six columns from the row type's offset.
 */
function blockStart(
  col: number,
  rowType: 0 | 2,
  offsets: readonly [number, number],
): number | null {
  const offset = rowType === 0 ? offsets[0] : offsets[1];
  const inBlock = mod(col - offset, 6);
  return inBlock < 3 ? col - inBlock : null;
}

export function MonogramPatternSection({
  grid = "print",
  rows,
  bands = true,
  boxed = false,
}: {
  grid?: PatternGrid;
  /**
   * Rows of small cells, over the grid's own (20 / 24). On the "site" grid
   * three small rows make one site row: 6 is a band two site rows high.
   */
  rows?: number;
  /** The frame's empty bands above and below; off for a band in a page. */
  bands?: boolean;
  /**
   * The band ends at the frame (1 December 2026, the designer): the rules
   * above and below it — the neighbouring sections' — are hidden in the
   * margins beside it, so its outline is the frame's rectangle.
   */
  boxed?: boolean;
} = {}) {
  const { ratio: PATTERN_RATIO, offsets, cols: COLS } = GRIDS[grid];
  const ROWS = rows ?? GRIDS[grid].rows;
  const band = bands ? "var(--grid-band)" : "0px";
  const fieldRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Measure | null>(null);

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const section = field?.closest("section");
    if (!field || !section) return;
    const update = () => {
      const s = section.getBoundingClientRect();
      const f = field.getBoundingClientRect();
      const cols =
        parseInt(
          getComputedStyle(section).getPropertyValue("--pat-cols"),
          10,
        ) || 12;
      setM({
        width: s.width,
        left: f.left - s.left,
        cell: f.width / cols,
        cols,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const lines: ReactNode[] = [];
  const glyphs: ReactNode[] = [];

  if (m) {
    const { left, cell, cols } = m;
    const h = cell / PATTERN_RATIO;
    const x = (c: number) => left + c * cell;

    // Horizontal rules: every row boundary, inside the frame — boxed, its
    // top and bottom edges too (the frame's full-width rule is off).
    for (let r = boxed ? 0 : 1; r < (boxed ? ROWS + 1 : ROWS); r++)
      lines.push(
        <line key={`h${r}`} x1={x(0)} x2={x(cols)} y1={r * h} y2={r * h} />,
      );

    // Vertical rules, inside the frame only, row by row: skipped between two
    // cells of the same monogram block.
    for (let r = 0; r < ROWS; r++) {
      const type = r % 4;
      for (let b = 1; b < cols; b++) {
        if (type === 0 || type === 2) {
          const a = blockStart(b - 1, type, offsets);
          if (a !== null && a === blockStart(b, type, offsets)) continue;
        }
        lines.push(
          <line
            key={`v${r}-${b}`}
            x1={x(b)}
            x2={x(b)}
            y1={r * h}
            y2={(r + 1) * h}
          />,
        );
      }
    }

    // Monograms: ( m ) one character per cell, whole blocks inside the frame
    // only.
    for (let r = 0; r < ROWS; r++) {
      const type = r % 4;
      if (type !== 0 && type !== 2) continue;
      for (let c = 0; c + 2 < cols; c++) {
        if (blockStart(c, type, offsets) !== c) continue;
        ["(", "m", ")"].forEach((char, i) => {
          const col = c + i;
          const cx = x(col + 0.5);
          glyphs.push(
            <text key={`t${r}-${c}-${i}`} x={cx} y={(r + 0.5) * h}>
              {char}
            </text>,
          );
        });
      }
    }
  }

  const height = m ? (ROWS * m.cell) / PATTERN_RATIO : 0;

  return (
    <section
      className={`relative w-full bg-cream ${COLS} ${boxed ? "z-2" : ""}`}
      style={{
        // Two bands plus the rows of pattern cells, the cell being the field's
        // width over --pat-cols: set in CSS, so no jump before measuring.
        height: `calc(2 * ${band} + ${ROWS} * (100cqw - 2 * var(--grid-margin)) / var(--pat-cols) / ${PATTERN_RATIO})`,
      }}
      aria-hidden
    >
      {/* Cream over the margins, a few pixels past the band's top and
          bottom: the full-width rules of the sections around it stop at the
          frame here. The frame's spines, on the margin's inner edge, stay. */}
      {boxed &&
        (["left", "right"] as const).map((side) => (
          <span
            key={side}
            aria-hidden
            className="pointer-events-none absolute -inset-y-1 bg-cream"
            style={{
              [side]: 0,
              width: "calc(var(--grid-margin) - var(--grid-line) / 2)",
            }}
          />
        ))}
      <CellGrid
        lineClassName="bg-sky"
        readout={false}
        cells={false}
        bands={bands}
        topRule={!boxed}
        subdivide={grid === "site" ? 2 : 1}
      />

      {/* The field — measured for the cell size. */}
      <div
        ref={fieldRef}
        className="pointer-events-none absolute"
        style={{
          left: "var(--grid-margin)",
          right: "var(--grid-margin)",
          top: band,
          bottom: band,
        }}
      />

      {m && (
        <svg
          className="pointer-events-none absolute inset-x-0 animate-[v2-fade_0.6s_ease-out]"
          style={{ top: band, overflow: "visible" }}
          width={m.width}
          height={height}
        >
          <g
            stroke="var(--palette-line)"
            strokeWidth={1}
            shapeRendering="crispEdges"
          >
            {lines}
          </g>
          <g
            fill="var(--palette-line)"
            textAnchor="middle"
            dominantBaseline="central"
            style={{
              fontFamily: "var(--font-face-owners-medium)",
              fontSize: `${(m.cell / PATTERN_RATIO) * 0.34}px`,
            }}
          >
            {glyphs}
          </g>
        </svg>
      )}
    </section>
  );
}
