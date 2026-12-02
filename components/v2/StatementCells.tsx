import { CellGrid } from "@/components/v2/CellGrid";
import { MonogramPatternSection } from "@/components/v2/MonogramPatternSection";

/**
 * A parenthesis drawn as a filled shape, the height of its box (2 December
 * 2026): thicker in the middle and tapered at its ends, as a typeface's
 * bracket. A stroke stretched to the text's height rendered jagged (the
 * designer); a filled outline stays sharp at any size.
 */
const OPEN_PAREN = "M30 2 Q -2 100 30 198 L 36 196 Q 8 100 36 4 Z";
const CLOSE_PAREN = "M10 2 Q 42 100 10 198 L 4 196 Q 32 100 4 4 Z";

function Paren({ side }: { side: "open" | "close" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 200"
      preserveAspectRatio="none"
      shapeRendering="geometricPrecision"
      className="h-auto w-[clamp(0.85rem,2vw,2rem)] shrink-0 self-stretch"
    >
      <path
        d={side === "open" ? OPEN_PAREN : CLOSE_PAREN}
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Moment's sentence on their parentheses — « Les parenthèses de notre logo
 * invitent à mettre les préoccupations du quotidien entre parenthèses, le
 * temps d'un repas » — set beside what it explains (2 December 2026, the
 * designer: alone and large it read as a slogan from nowhere). Two trials,
 * on test pages before À propos:
 *
 *   "parens"  the sentence literally between parentheses: a tall ( and )
 *             either side, the sentence centred between them, on the grid
 *   "tissue"  the sentence on Rond Carré's tissue paper, the ( m ) pattern
 *             round it, on a cream block
 *
 * The owners' words, unchanged.
 */
export function StatementCells({
  text,
  variant,
}: {
  text: string;
  variant: "parens" | "tissue";
}) {
  if (variant === "tissue") {
    return (
      <div className="relative">
        <MonogramPatternSection grid="site" rows={15} bands={false} boxed />
        <div
          className="absolute inset-0 z-3 grid items-center"
          style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
        >
          <div className="col-[2/span_4] min-w-0 p-(--v2-pad) md:col-[3/span_10] lg:col-[5/span_10]">
            <p className="text-heading border border-sky bg-cream p-(--v2-pad) text-center text-balance">
              {text}
            </p>
          </div>
        </div>
      </div>
    );
  }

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
        className="relative grid py-(--space-section) md:py-[12svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[3/span_10] lg:col-[5/span_10]">
          {/* As wide as the sentence, so the parentheses hug it. */}
          <div className="mx-auto flex w-fit max-w-full items-stretch gap-[clamp(0.5rem,1.5vw,1.5rem)]">
            <Paren side="open" />
            <p className="text-heading max-w-[32ch] self-center py-[1svh] text-center text-balance">
              {text}
            </p>
            <Paren side="close" />
          </div>
        </div>
      </div>
    </section>
  );
}
