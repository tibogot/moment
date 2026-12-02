import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import TextReveal from "@/components/TextReveal";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { RowSnap } from "@/components/v2/RowSnap";
import { REVEAL_BLOCK, REVEAL_BLOCK_ON_SKY } from "@/lib/colors";
import { cn } from "@/lib/utils";

type StoryCellsProps = {
  label: string;
  title: string;
  body: string;
  /** A URL from the Studio, or a bundled photograph. */
  src: string | StaticImageData;
  /** Which half the photograph takes from tablet up. */
  imageSide?: "left" | "right";
  /** The middle one of the three is on sky, as on the live home. */
  theme?: "cream" | "sky";
  /**
   * Where to read more, under the text (30 November 2026: the two home
   * beats were dead ends). The site's button, as every call to action.
   */
  link?: { href: string; label: string };
};

/**
 * The live home's three beats — la cuisine, la livraison, la table
 * (StickyTitleSection) — on the 16 / 12 / 4 grid (25 November 2026). Same
 * idea: half text, half photograph, the photograph changing side each time,
 * the middle one on sky.
 *
 * Eight rows of cells, everywhere.
 *   desktop  photograph 8 × 8 cells (a 3/4 portrait), edge to edge, rules
 *            over it; the text's half one block of 8 × 8 cells, the text
 *            held at its top (sticky, under the navbar) while the
 *            photograph scrolls past, as on the live home
 *   tablet   the same on 6 cells a half
 *   phone    the text on rows 1–4, the photograph under it, 4 × 4 cells
 *
 * The text half has no rule inside it: a held title moving over cells would
 * cross their lines.
 */
/** The faint cells under the held text: 45% of the rules' colour. */
const FAINT = {
  cream: "rgb(167 197 238 / 0.45)",
  sky: "rgb(248 247 242 / 0.45)",
} as const;

export function StoryCells({
  label,
  title,
  body,
  src,
  imageSide = "right",
  link,
  theme = "cream",
}: StoryCellsProps) {
  const sky = theme === "sky";
  const imageLeft = imageSide === "left";

  return (
    <section
      className={cn("relative w-full text-black", sky ? "bg-sky" : "bg-cream")}
    >
      <CellGrid
        lineClassName={sky ? "bg-cream" : "bg-sky"}
        bands={false}
        readout={false}
        subdivide={2}
        linesOnTop
      />
      <div
        // On a phone the text's block as tall as the text (2 December 2026:
        // four rows left most of it empty above the label), the photo's
        // four rows under it; from a tablet up, eight rows as before.
        className="relative grid [--story-rows:auto_repeat(4,var(--s-cell-h))] md:[--story-rows:repeat(8,var(--s-cell-h))]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "var(--story-rows)",
        }}
      >
        {/* The text's half: one block of all 8 rows from tablet up (rows
            1–4 on a phone), the grid's own rules taken out of it. Its cells
            are drawn again, faint, as its background; the text is held on
            top of them in an opaque panel that slides down through them as
            the photograph scrolls past — the live home's effect, on the
            grid's cells. */}
        <div
          data-grid-hole
          className={cn(
            "relative col-[2/span_4] row-[1] min-w-0 text-left md:row-[1/span_8]",
            imageLeft
              ? "md:col-[8/span_6] lg:col-[10/span_8]"
              : "md:col-[2/span_6] lg:col-[2/span_8]",
          )}
        >
          {/* The faint cells: a rule every cell across and every row down,
              centred on the lines like the grid's own. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              backgroundImage: `linear-gradient(to right, ${FAINT[theme]} var(--grid-line), transparent var(--grid-line)), linear-gradient(to bottom, ${FAINT[theme]} var(--grid-line), transparent var(--grid-line))`,
              backgroundSize: "var(--s-cell-w) 100%, 100% var(--s-cell-h)",
              backgroundPosition:
                "calc(var(--grid-line) / -2) 0, 0 calc(var(--grid-line) / -2)",
            }}
          />
          {/* The held panel: opaque, closed by a full rule along its foot,
              so it reads as a panel moving through the cells. Whole rows
              high (RowSnap), so at rest its rules fall on row lines: the
              label at the foot of the first row, its rule that row's line,
              the panel's foot rule another. */}
          <RowSnap
            className={cn(
              "relative md:sticky md:top-[calc(var(--grid-band)_+_var(--announcement-h,0px))] md:border-b",
              sky ? "bg-sky md:border-cream" : "bg-cream md:border-sky",
            )}
          >
            <div
              className={cn(
                "flex h-(--space-head) items-end border-b px-(--v2-pad) pb-(--v2-pad)",
                sky ? "border-cream" : "border-sky",
              )}
            >
              <span className="text-label inline-flex items-baseline gap-2">
                {/* The label's mark, in the rules' colour: sky on cream,
                    cream on sky. */}
                <LabelMark onSky={sky} />
                {label}
              </span>
            </div>
            <div className="flex flex-col gap-[3svh] p-(--v2-pad)">
              <TextReveal
                blockColor={sky ? REVEAL_BLOCK_ON_SKY : REVEAL_BLOCK}
                stagger={0.12}
              >
                <h2 className="text-title text-balance wrap-break-word">
                  {title}
                </h2>
              </TextReveal>
              <TextReveal
                blockColor={sky ? REVEAL_BLOCK_ON_SKY : REVEAL_BLOCK}
                stagger={0.08}
                duration={0.6}
              >
                <p className="text-body max-w-[52ch] text-pretty">{body}</p>
              </TextReveal>
              {/* The site's button (30 November 2026: a call to action,
                  so drawn as one): sky on cream; on the sky beat, cream,
                  as on the FAQ's sky band. */}
              {link && (
                <Link href={link.href} className="group inline-flex self-start">
                  <span
                    className={cn(
                      "border px-3 py-2.5 transition-colors duration-500",
                      sky
                        ? "cta-slide cta-slide-sky"
                        : "cta-slide",
                    )}
                  >
                    <span className="text-button inline-flex items-center gap-2">
                      {link.label}
                      <span
                        className="transition-transform duration-500 group-hover:translate-x-1.5"
                        aria-hidden
                      >
                        &rarr;
                      </span>
                    </span>
                  </span>
                </Link>
              )}
            </div>
          </RowSnap>
        </div>

        {/* The photograph: 8 × 8 cells (6 × 8 on a tablet, 4 × 4 on a
            phone), edge to edge. */}
        <div
          data-grid-hole
          className={cn(
            "relative col-[2/span_4] row-[2/span_4] overflow-hidden md:row-[1/span_8]",
            imageLeft
              ? "md:col-[2/span_6] lg:col-[2/span_8]"
              : "md:col-[8/span_6] lg:col-[10/span_8]",
          )}
        >
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 48rem) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
