import type { ReactNode } from "react";
import TextReveal from "@/components/TextReveal";
import { CellGrid } from "@/components/v2/CellGrid";
import { REVEAL_BLOCK } from "@/lib/colors";

type PinnedStatementProps = {
  /** One sentence, set large. */
  text: string;
  /** The section that slides up over it. */
  children: ReactNode;
};

/**
 * A pause on the home (30 November 2026, the designer's idea, in place of a
 * full-screen photo tried the same day): one sentence on four rows of cells,
 * pinned under the navbar while the next section slides up over it, like a
 * sheet laid on a page.
 *
 * Plain CSS: the statement is `sticky` under the navbar's band, and the
 * section after it, passed as `children`, shares its parent and sits above
 * it, opaque. The pin ends with that parent — once the section has covered
 * the statement the two scroll on together. The next section's own sticky
 * text (StoryCells) only starts once it has covered the statement, so the
 * two effects never run at once.
 *
 *   desktop  the sentence over cells 1–12
 *   tablet   cells 1–10
 *   phone    the 4 cells
 */
export function PinnedStatement({ text, children }: PinnedStatementProps) {
  return (
    <div className="relative">
      <section className="sticky top-(--grid-band) w-full bg-cream text-black">
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          readout={false}
          subdivide={2}
        />
        <div
          className="relative grid"
          style={{
            gridTemplateColumns: "var(--s-grid-columns)",
            gridTemplateRows: "repeat(4, var(--s-cell-h))",
          }}
        >
          <div
            data-grid-hole
            className="col-[2/span_4] row-[1/span_4] flex min-w-0 items-center p-(--v2-pad) md:col-[2/span_10] lg:col-[2/span_12]"
          >
            {/* text-left: TextReveal centres each split line unless an
                ancestor opts out. */}
            <div className="min-w-0 text-left">
              <TextReveal blockColor={REVEAL_BLOCK} stagger={0.12}>
                <p className="text-title text-balance wrap-break-word">
                  {text}
                </p>
              </TextReveal>
            </div>
          </div>
        </div>
      </section>
      <div className="relative z-1">{children}</div>
    </div>
  );
}
