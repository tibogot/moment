"use client";

import { useLayoutEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { useDictionary } from "@/components/LocaleProvider";
import { REVEAL_BLOCK } from "@/lib/colors";
import { finishIfReducedMotion, gsap } from "@/lib/gsap";
import { useAboutNav } from "@/components/AboutNavProvider";
import { CellGrid } from "@/components/v2/CellGrid";
// Placeholders (25 November 2026) until the owners pick the house's own.
import { useNavPhotos } from "@/components/NavPhotosProvider";
import firstImage from "@/public/images/svitlana.jpg";
import secondImage from "@/public/images/nicole-herrero.jpg";

/* The bar's size, like the shop menu's families (28 November 2026): at 12px
   the two menus read as two different sizes side by side. */
const linkClassName = "text-label group block w-full cursor-pointer py-2.5";

const linkLabelClassName = "animated-underline";

type AboutNavMenuProps = {
  onNavigate?: () => void;
  /**
   * The panel is open on About. The navbar keeps this menu mounted after it
   * closes, so the photographs' reveal plays on each opening, not on mount.
   */
  open?: boolean;
  /**
   * Another menu in the same shape (30 November 2026, the Événements menu):
   * its links, its two photos and its name. Without them, About's.
   */
  links?: { key: string; href: string; label: string }[];
  photos?: [string | StaticImageData, string | StaticImageData];
  label?: string;
};

/**
 * The text's block reveal (TextReveal), on the photographs: a block of the
 * reveal colour grows across from the left, the photograph appears under it,
 * the block leaves to the right. Same duration and easing as the text; the
 * second photograph a beat after the first. As the block leaves, the
 * photograph zooms out gently inside its frame, to its own size. It starts while the panel is
 * still opening, so the two finish together.
 */
const REVEAL_DURATION = 0.75;
const REVEAL_DELAY = 0.2;
const REVEAL_STAGGER = 0.15;
/**
 * The photograph, a little enlarged under the block, settles to its size —
 * in the time the block takes to leave, so nothing moves once it has gone
 * (28 November 2026: at 1.4s the photo went on shrinking alone for 0.6s
 * after the reveal, and read as the image resizing at the end).
 */
const ZOOM_FROM = 1.12;
const ZOOM_DURATION = REVEAL_DURATION;

/**
 * What sits behind "About": the story, the news, the FAQ, and two
 * photographs.
 *
 * Deliberately not built on ShopNavMenu. That panel is a browse surface — a
 * column of collections against a live product preview — and three text links
 * dropped into it would read as a page that failed to load. The labels still
 * sit on the left in the same type; each row is a hit target across the
 * content columns so you don't have to aim at the letters, and stops at the
 * page padding.
 *
 * On the page's 16-cell grid since 28 November 2026, like the shop menu (it
 * was the last panel on the old 7-column layout, and Shift + G showed no grid
 * on it): three rows; the links in one block over cells 1–10, then two
 * portraits of 3 cells by 3 rows — 3/4 — side by side. Every block is a
 * `data-grid-hole`, so the grid draws only the rules between them.
 */
const ROWS = 3;
export function AboutNavMenu({
  onNavigate,
  open = false,
  links,
  photos,
  label,
}: AboutNavMenuProps) {
  const dict = useDictionary();
  const aboutNav = useAboutNav();
  // The Studio's photos ("Page À propos" → Menu), else the built-in ones.
  const navPhotos = useNavPhotos();
  const items =
    links ??
    aboutNav.map(({ key, href }) => ({
      key,
      href,
      label: dict.aboutNav[key],
    }));
  const pictures = photos ?? [
    navPhotos.aboutFirst ?? firstImage,
    navPhotos.aboutSecond ?? secondImage,
  ];
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  // A layout effect, so the photographs are hidden before the panel's first
  // frame: after a paint, the last opening's photo showed for an instant.
  useLayoutEffect(() => {
    // Closing: leave the photographs as they are while the panel folds
    // away; the next opening resets them.
    if (!open) return;
    const images = imageRefs.current.filter(Boolean);
    const blocks = blockRefs.current.filter(Boolean);
    gsap.set(images, { opacity: 0, scale: ZOOM_FROM });
    gsap.set(blocks, { scaleX: 0, transformOrigin: "left center" });

    const timeline = gsap.timeline();
    // One small timeline per photograph, each placed at its own start: a
    // chain on the main timeline would queue the second behind the first.
    blocks.forEach((block, index) => {
      const reveal = gsap
        .timeline()
        .to(block, {
          scaleX: 1,
          duration: REVEAL_DURATION,
          ease: "power4.inOut",
        })
        .set(images[index], { opacity: 1 })
        .set(block, { transformOrigin: "right center" })
        .to(block, {
          scaleX: 0,
          duration: REVEAL_DURATION,
          ease: "power4.inOut",
        })
        // As the block leaves, the photograph settles: a slow zoom out
        // inside its frame, from the moment it appears.
        .to(
          images[index],
          { scale: 1, duration: ZOOM_DURATION, ease: "power3.out" },
          "<",
        );
      timeline.add(reveal, REVEAL_DELAY + index * REVEAL_STAGGER);
    });
    finishIfReducedMotion(timeline);
    return () => {
      timeline.kill();
    };
  }, [open]);

  return (
    <div className="v2">
      <section className="relative border-b border-sky bg-cream">
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          readout={false}
          subdivide={2}
          linesOnTop
        />
        <div
          className="relative grid"
          style={{
            gridTemplateColumns: "var(--s-grid-columns)",
            gridTemplateRows: `repeat(${ROWS}, var(--s-cell-h))`,
          }}
        >
          <nav
            aria-label={label ?? dict.nav.about}
            data-grid-hole
            className="flex min-w-0 flex-col p-(--v2-pad)"
            style={{ gridColumn: "2 / span 10", gridRow: `1 / span ${ROWS}` }}
          >
            {items.map(({ key, href, label: itemLabel }) => (
              <Link
                key={key}
                href={href}
                className={linkClassName}
                onClick={onNavigate}
              >
                <span className={linkLabelClassName}>{itemLabel}</span>
              </Link>
            ))}
          </nav>

          {/* Two portraits, 3 cells by 3 rows each, each inset by the cell
          padding (--v2-pad) like the carousels' product photos — so the two
          have air between them rather than meeting on one rule. Decorative:
          the links carry the meaning. */}
          {pictures.map((image, index) => (
            <div
              key={index}
              aria-hidden
              data-grid-hole
              className="min-w-0 p-(--v2-pad)"
              style={{
                gridColumn: `${12 + index * 3} / span 3`,
                gridRow: `1 / span ${ROWS}`,
              }}
            >
              <div className="relative h-full overflow-hidden">
                <div
                  ref={(element) => {
                    imageRefs.current[index] = element;
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    // Not the frame's width (~19vw): a landscape photograph covering
                    // a 3/4 frame is drawn about twice as wide as the frame, and the
                    // zoom adds 20% — the frame's width made the browser fetch a
                    // file a third of the width it was drawn at, and it showed.
                    sizes="45vw"
                    className="object-cover"
                  />
                </div>
                <div
                  ref={(element) => {
                    blockRefs.current[index] = element;
                  }}
                  // A pixel past the frame on every side, cropped by it: at
                  // fractional positions the block's soft edges let a
                  // hairline of the photo show through.
                  className="absolute -inset-px"
                  style={{ backgroundColor: REVEAL_BLOCK }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* The band that closes the panel, as under the hero: the rule above,
          then a --grid-band of page with the spines running through — the
          brand's mirror of the navbar's own band. */}
      <section
        aria-hidden
        className="relative bg-cream"
        style={{ height: "var(--grid-band)" }}
      >
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          cells={false}
          readout={false}
          subdivide={2}
          topRule={false}
        />
      </section>
    </div>
  );
}
