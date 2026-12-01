import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import {
  formatEventCaption,
  formatGuestRange,
  type EventCopy,
  type EventOccasionLabels,
  type ResolvedPastEvent,
} from "@/lib/events";
import type { Locale } from "@/lib/i18n/config";
import { urlFor } from "@/lib/sanity/image";

type RealisationsCellsProps = {
  locale: Locale;
  events: ResolvedPastEvent[];
  copy: EventCopy;
  occasions: EventOccasionLabels;
  label: string;
  heading: string;
};

/**
 * The events Moment has already catered (1 December 2026, the events page):
 * the Studio's "Réalisations", newest first, pinned ones ahead. Each a photo
 * 4 cells wide (2 on a tablet's 12, 4 on a phone's 4) and its caption under
 * it — kind · guests · place · month, composed by `formatEventCaption`, never
 * typed by hand.
 *
 * Nothing at all while there are none: no placeholder, since a stand-in
 * reference would claim an event that never happened.
 */
export function RealisationsCells({
  locale,
  events,
  copy,
  occasions,
  label,
  heading,
}: RealisationsCellsProps) {
  if (events.length === 0) return null;
  const range = formatGuestRange(copy, events);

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
        className="relative grid gap-y-[5svh] py-[7svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_16]">
          <h2 className="text-label flex items-baseline gap-2">
            <LabelMark />
            {label}
          </h2>
          <p className="text-heading mt-4 max-w-[24ch]">{heading}</p>
          {range && <p className="text-body mt-3">{range}</p>}
        </div>
        <ul className="col-[2/span_4] grid min-w-0 grid-cols-1 gap-y-[4svh] md:col-[2/span_12] md:grid-cols-3 lg:col-[2/span_16] lg:grid-cols-4">
          {events.map((event) => {
            const caption = formatEventCaption(locale, copy, occasions, event);
            const image = event.images[0];
            return (
              <li key={event._id} className="min-w-0 px-(--v2-pad)">
                <div className="relative aspect-3/4 overflow-hidden bg-sky/20">
                  <Image
                    src={urlFor(image).width(900).auto("format").url()}
                    alt={caption}
                    fill
                    sizes="(max-width: 768px) 90vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-label mt-3">{caption}</p>
                {event.note && (
                  <p className="text-body mt-1 text-pretty">{event.note}</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
