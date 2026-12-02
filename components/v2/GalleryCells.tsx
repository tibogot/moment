import Image from "next/image";
import type { CSSProperties } from "react";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";

export type GalleryPhoto = {
  url: string;
  width: number;
  height: number;
  lqip?: string | null;
};

type Slot = {
  /** Desktop (16 cells): column start, row start, width, height, in cells. */
  lg: [number, number, number, number];
  /** Tablet (12) and phone (4): width and height, placed by the browser. */
  md: [number, number];
  sm: [number, number];
};

/*
 * The desktop page, drawn as a calendar (2 December 2026): photos of a few
 * sizes on whole cells, and cells left empty between them, so the grid shows
 * through like the days of a month. A cell is 3/4, so a photo w × h cells is
 * 3w : 4h — a square of cells is a portrait close to the camera's 2/3, two
 * cells wide per cell high a landscape.
 *
 * Three bands of rows; the slots by orientation: `portrait` for the 2/3
 * photos, `landscape`, `tall` (a phone's 9/16), `standard` (3/4).
 */
const PORTRAIT: Slot[] = [
  { lg: [1, 1, 5, 5], md: [6, 6], sm: [4, 4] },
  { lg: [7, 3, 3, 3], md: [3, 3], sm: [2, 2] },
  { lg: [11, 1, 4, 4], md: [3, 3], sm: [2, 2] },
  { lg: [2, 7, 4, 4], md: [4, 4], sm: [4, 4] },
  { lg: [12, 11, 5, 5], md: [6, 6], sm: [2, 2] },
  { lg: [6, 12, 4, 4], md: [3, 3], sm: [2, 2] },
  { lg: [1, 14, 3, 3], md: [3, 3], sm: [4, 4] },
  { lg: [2, 18, 4, 4], md: [4, 4], sm: [2, 2] },
  { lg: [9, 18, 3, 3], md: [4, 4], sm: [2, 2] },
  { lg: [13, 18, 3, 3], md: [4, 4], sm: [4, 4] },
];
const LANDSCAPE: Slot[] = [{ lg: [8, 6, 8, 4], md: [12, 6], sm: [4, 2] }];
const TALL: Slot[] = [{ lg: [4, 22, 4, 6], md: [4, 6], sm: [2, 3] }];
const STANDARD: Slot[] = [{ lg: [10, 22, 5, 5], md: [6, 6], sm: [4, 4] }];

function kind(photo: GalleryPhoto) {
  const ratio = photo.height / photo.width;
  if (ratio < 1) return "landscape";
  if (ratio > 1.6) return "tall";
  if (ratio < 1.4) return "standard";
  return "portrait";
}

/** Each photo to a free slot of its shape; a photo with none left is dropped. */
function place(photos: GalleryPhoto[]) {
  const free = {
    portrait: [...PORTRAIT],
    landscape: [...LANDSCAPE],
    tall: [...TALL],
    standard: [...STANDARD],
  };
  return photos.flatMap((photo) => {
    const slot = free[kind(photo)].shift() ?? free.portrait.shift();
    return slot ? [{ photo, slot }] : [];
  });
}

/**
 * A page of photographs on the 16 / 12 / 4 grid (2 December 2026, a lab for
 * the gallery the designer asked to be reminded of): a label and a title,
 * then the photos, each inset by the cell padding and marked as a hole so no
 * line crosses it. The cells are drawn: the empty ones are the calendar's
 * days without a photo. On a tablet and a phone the browser packs them (dense),
 * at the sizes in `md` and `sm`.
 */
export function GalleryCells({
  label,
  title,
  body,
  photos,
}: {
  label: string;
  title: string;
  body: string;
  photos: GalleryPhoto[];
}) {
  const placed = place(photos);

  return (
    <section
      className="relative w-full bg-cream"
      style={{ paddingTop: "var(--grid-band)" }}
    >
      <CellGrid
        lineClassName="bg-sky"
        subdivide={2}
        readout={false}
        bottomBand="0px"
      />
      <div
        className="relative grid py-(--space-section) md:py-(--s-cell-h)"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div
          data-grid-hole
          className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_8] lg:col-[2/span_8]"
        >
          <p className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </p>
          <h1 className="text-title mt-6 max-w-[18ch]">{title}</h1>
          <p className="text-body mt-6 max-w-[42ch] text-pretty">{body}</p>
        </div>

        {/* The rows start on the list's top edge (data-grid-anchor), so the
            drawn cells and the photos' cells are the same cells. */}
        <ul
          data-grid-anchor
          className="col-[2/-2] mt-(--space-head) grid grid-flow-row-dense grid-cols-4 md:mt-(--s-cell-h) md:grid-cols-12 lg:grid-cols-16"
          style={{ gridAutoRows: "var(--s-cell-h)" }}
        >
          {placed.map(({ photo, slot }) => (
            <li
              key={photo.url}
              data-grid-hole
              className="[grid-column:span_var(--sm-w)] [grid-row:span_var(--sm-h)] md:[grid-column:span_var(--md-w)] md:[grid-row:span_var(--md-h)] lg:[grid-column:var(--lg-c)/span_var(--lg-w)] lg:[grid-row:var(--lg-r)/span_var(--lg-h)] p-(--v2-pad)"
              style={
                {
                  "--sm-w": slot.sm[0],
                  "--sm-h": slot.sm[1],
                  "--md-w": slot.md[0],
                  "--md-h": slot.md[1],
                  "--lg-c": slot.lg[0],
                  "--lg-r": slot.lg[1],
                  "--lg-w": slot.lg[2],
                  "--lg-h": slot.lg[3],
                } as CSSProperties
              }
            >
              <div className="group relative h-full w-full overflow-hidden bg-sky/20">
                <Image
                  src={`${photo.url}?auto=format`}
                  alt=""
                  fill
                  sizes={`(max-width: 768px) ${slot.sm[0] * 25}vw, ${Math.round((slot.lg[2] / 16) * 100)}vw`}
                  placeholder={photo.lqip ? "blur" : "empty"}
                  blurDataURL={photo.lqip ?? undefined}
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
