import { LocaleLink as Link } from "@/components/LocaleLink";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";

type NoteLinkCellsProps = {
  /** Left: a small label with the sky mark, and a line under it. */
  note: { label: string; text: string };
  /** Right: a line and the site's sky button to another page. */
  link: { text: string; label: string; href: string };
};

/**
 * A short band of two halves on the grid (1 December 2026, the coffee page):
 * a note on the left — the counter's coffee and matcha brands — and on the
 * right a line with a button to a related page — Événements. Cells 1–8 and
 * 9–16 (1–6 and 7–12 on a tablet), stacked on a phone.
 */
export function NoteLinkCells({ note, link }: NoteLinkCellsProps) {
  return (
    <section className="relative w-full bg-cream">
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        cells={false}
        readout={false}
        subdivide={2}
      />
      <div
        // The spacing scale on a phone (2 December 2026); a tablet up as before.
        className="relative grid gap-y-(--space-block) py-(--space-section) md:gap-y-[5svh] md:py-[7svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_6] lg:col-[2/span_8]">
          <p className="text-label flex items-baseline gap-2">
            <LabelMark />
            {note.label}
          </p>
          <p className="text-body mt-3 max-w-[40ch] text-pretty">{note.text}</p>
        </div>
        <div className="col-[2/span_4] flex min-w-0 flex-col items-start gap-4 px-(--v2-pad) md:col-[8/span_6] lg:col-[10/span_8]">
          <p className="text-body max-w-[40ch] text-pretty">{link.text}</p>
          <Link href={link.href} className="group inline-flex">
            <span className="border border-sky bg-sky px-3 py-2.5 cta-slide">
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
        </div>
      </div>
    </section>
  );
}
