import { CellGrid } from "@/components/v2/CellGrid";
import { MonogramPatternSection } from "@/components/v2/MonogramPatternSection";

/**
 * A parenthesis drawn as a stroke, the height of its box (2 December 2026):
 * a font's bracket at three rows tall would be a typeface fight and a
 * hand-typed size; a curve scales with the cells and stays crisp.
 */
function Paren({ side }: { side: "open" | "close" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 200"
      preserveAspectRatio="none"
      className="h-full w-[clamp(1.25rem,3.5vw,3.5rem)] shrink-0"
    >
      <path
        d={side === "open" ? "M32 4 Q 4 100 32 196" : "M8 4 Q 36 100 8 196"}
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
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
        className="relative grid py-[12svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] flex min-w-0 items-stretch gap-[clamp(0.5rem,2vw,2.5rem)] px-(--v2-pad) md:col-[3/span_10] lg:col-[4/span_12]">
          <Paren side="open" />
          <p className="text-heading flex-1 self-center py-[4svh] text-center text-balance">
            {text}
          </p>
          <Paren side="close" />
        </div>
      </div>
    </section>
  );
}
