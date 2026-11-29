import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";

type WhyUsCellsProps = {
  label: string;
  headline: string;
  /** Four reasons, title and text. */
  reasons: readonly { title: string; body: string }[];
};

/**
 * "Pourquoi nous" on the home (29 November 2026) — a first version, to be
 * redesigned. Four reasons in the owners' own words: their values and their
 * delivery text from the About page (dictionary `about`), not new claims;
 * the headline is their home intro sentence, "bien manger … sans rien
 * sacrifier au goût".
 *
 * On the 16 / 12 / 4 grid: the label and the headline over the left half,
 * then the four reasons a quarter of the grid each from a desktop up (4 cells
 * of 16), two across on a tablet (6 of 12), stacked on a phone — numbered in
 * sky like the FAQ's steps.
 */
export function WhyUsCells({ label, headline, reasons }: WhyUsCellsProps) {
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
        className="relative grid pt-[10svh] pb-[12svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_10] lg:col-[2/span_9]">
          <h2 className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </h2>
          <p className="font-owners-narrow-bold mt-[3svh] max-w-full text-[9vw] leading-[0.92] tracking-[-0.005em] wrap-break-word uppercase md:text-[length:calc(var(--s-cell-w)*0.55)]">
            {headline}
          </p>
        </div>

        <ol className="col-[2/-2] mt-[8svh] grid gap-y-[6svh] md:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, index) => (
            <li key={reason.title} className="min-w-0 px-(--v2-pad)">
              <span
                aria-hidden
                className="font-owners-narrow-bold block text-[clamp(32px,3.2vw,52px)] leading-none text-sky tabular-nums"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-owners-narrow-bold mt-[2svh] text-[7vw] leading-[0.95] tracking-[-0.005em] uppercase md:text-[min(2.2vw,3.6svh)]">
                {reason.title}
              </h3>
              <p className="text-body mt-[2svh]">{reason.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
