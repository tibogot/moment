import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";

type PausePhotoProps = {
  /** A URL from the Studio ("Photo plein écran"), or a bundled one. */
  src: string | StaticImageData;
  blurDataURL?: string;
  /** The section that slides up over the photo. */
  children: ReactNode;
};

/**
 * A pause on the home (30 November 2026, the designer's idea): one screen of
 * photograph, nothing to read or click, that stays pinned while the next
 * section slides up over it, like a sheet laid on a print.
 *
 * Plain CSS: the photo is `sticky` at the top, and the section after it,
 * passed as `children`, shares its parent and sits above it, opaque. The
 * pin ends with that parent — once the section has covered the photo the
 * two scroll on together, the photo hidden behind it. The section's own
 * sticky text (StoryCells) only starts once it has covered the photo, so
 * the two effects never run at once.
 *
 * Exactly one screen, phone included; the cream navbar lies over its top
 * band, as on the hero. The frame's outer lines in sky, as on the hero.
 */
export function PausePhoto({ src, blurDataURL, children }: PausePhotoProps) {
  return (
    <div className="relative">
      <section
        aria-hidden
        className="sticky top-0 h-svh w-full overflow-hidden"
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          placeholder={blurDataURL ? "blur" : undefined}
          blurDataURL={blurDataURL}
          className="object-cover"
        />
        <CellGrid lineClassName="bg-sky" cells={false} readout={false} />
      </section>
      <div className="relative z-1">{children}</div>
    </div>
  );
}
