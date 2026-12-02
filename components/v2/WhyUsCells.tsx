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
        className="relative grid py-(--space-section) md:pt-[10svh] md:pb-[12svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_10] lg:col-[2/span_9]">
          <h2 className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </h2>
          <p className="text-title mt-[3svh] max-w-full wrap-break-word">
            {headline}
          </p>
        </div>

        <ol className="col-[2/-2] mt-(--space-block) grid gap-y-(--space-block) md:mt-[8svh] md:grid-cols-2 md:gap-y-[6svh] lg:grid-cols-4">
          {reasons.map((reason, index) => (
            <li key={reason.title} className="min-w-0 px-(--v2-pad)">
              <span
                aria-hidden
                className="text-numeral block text-sky"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-heading mt-[2svh]">{reason.title}</h3>
              <p className="text-body mt-[2svh]">{reason.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
