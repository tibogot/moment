import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";

type SplitIntroCellsProps = {
  /** The small label with the sky mark: the page's name. */
  label: string;
  /** The page's h1. */
  title: string;
  body?: string;
  src: string | StaticImageData;
};

/**
 * A page's opening as "Notre histoire" (StoryCells): the text on the left,
 * a photograph on the right — but no cells drawn inside, only the frame
 * (1 December 2026, the À propos page, in place of its large title).
 *
 *   desktop  the text on cells 1–7, held at the top; the photo on 9–16,
 *            six rows tall (a little wider than 3/4)
 *   tablet   text 1–6, photo 7–12
 *   phone    the text, then the photo full width, 3/4
 *
 * Under the navbar: a band's space above.
 */
export function SplitIntroCells({
  label,
  title,
  body,
  src,
}: SplitIntroCellsProps) {
  return (
    <section
      className="relative w-full bg-cream"
      style={{ paddingTop: "var(--grid-band)" }}
    >
      <CellGrid
        lineClassName="bg-sky"
        bands={false}
        cells={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid gap-y-[5svh] pt-[6svh] pb-[8svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_6] lg:col-[2/span_7]">
          <p className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </p>
          <h1 className="text-title mt-[3svh] max-w-full text-balance wrap-break-word">
            {title}
          </h1>
          {body && <p className="text-body mt-[3svh] max-w-[46ch]">{body}</p>}
        </div>
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[8/span_6] lg:col-[10/span_8]">
          <div className="relative aspect-3/4 overflow-hidden bg-sky/20 md:aspect-auto md:h-[calc(var(--s-cell-h)*6)]">
            <Image
              src={src}
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 90vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
