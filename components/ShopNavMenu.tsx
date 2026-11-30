"use client";

import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { useMemo, useState } from "react";
import { CellGrid } from "@/components/v2/CellGrid";
import { routes } from "@/lib/routes";
import { useDictionary } from "@/components/LocaleProvider";
import { resolveFamilies } from "@/lib/shopify/nav-groups";
import type { ShopifyCollection, ShopifyProduct } from "@/lib/shopify/queries";
import { useNavPhotos } from "@/components/NavPhotosProvider";
import sandwichesImage from "@/public/images/moment-sandwiches.jpg";
import sweetPotsImage from "@/public/images/moment-sweet-pots.jpg";
import tableImage from "@/public/images/moment-table.jpg";

type ShopNavMenuProps = {
  /** Unused since the resting photo became the table (28 November 2026). */
  products?: ShopifyProduct[];
  collections: ShopifyCollection[];
  onNavigate?: () => void;
};

/**
 * The owners' photos for two sub-categories, shown when they are hovered —
 * their PDF, page 7, in the "Nos produits" menu's structure: "Photo à
 * retrouver dans l'onglet sweets pots en haut", "Photo dans Bagels &
 * Sandwiches" (30 November 2026; read first as the collection pages' header,
 * where they were until then). Before the collection's own Shopify image.
 */
const OWNER_PHOTOS: Record<string, StaticImageData> = {
  "sweet-pots": sweetPotsImage,
  "bagels-sandwiches": sandwichesImage,
};

/** Families per row of the menu, each FAMILY_SPAN cells of the 16 wide. */
const FAMILIES_PER_ROW = 6;
const FAMILY_SPAN = 2;
/** Grid rows a row of families takes. */
const FAMILY_ROWS = 2;
/** The photo: 4 cells wide, 2 rows tall, beside the line of families. */
const PHOTO_ROWS = 2;

/* Two type styles carry the hierarchy, not an indent: the families in the
   bar's capitals, their sub-categories in the light text face. */
const familyClassName = "text-label group block";
const childClassName = "text-caption group block";
const labelClassName = "animated-underline";

/*
 * The shop menu as a grid (27 November 2026, to try — the single column of
 * thirteen-odd lines had no hierarchy to speak of): the owners' six families
 * (lib/shopify/nav-groups.ts) as headings, three to a row, each in a block of
 * 4 cells by 2 rows of the page's 16 / 3/4 grid, its sub-categories listed
 * under it. Room for five or six sub-categories a family, and a seventh
 * family just starts a new row.
 *
 * On the right one photo, 4 cells by 4 rows, that follows the hovered family:
 * the collection's own image from Shopify, else its first product's — and
 * the whole table at rest and on "Tout". No caption: the hovered link is
 * already underlined beside it (28 November 2026). Under it, a plain cell,
 * which keeps the photo 3/4 and in line with the bottom row. At the bottom,
 * "Tout". The moments of the day (Brunch, Lunch, Pause) left the menu on 28
 * November 2026: a second way of sorting beside the families, which the
 * owners never asked for here — they stay on the home's first carousel and
 * in the shop's filters.
 *
 * Every block is a `data-grid-hole`, so the grid draws only the rules
 * between them; a family slot left empty is one plain block too.
 *
 * One line since 30 November 2026: the six families side by side, 2 cells
 * each, the photo 4 cells by 2 rows beside them, and "Tous les produits" in
 * the band that closes the panel. Three to a row, 2 rows each, with a row
 * of its own for "Tout", the panel took three quarters of the screen, half
 * of it empty boxes (three families have no sub-category). A seventh family
 * starts a second line.
 */
export function ShopNavMenu({ collections, onNavigate }: ShopNavMenuProps) {
  const dict = useDictionary();
  const [hovered, setHovered] = useState<string | null>(null);
  // The Studio's resting photo (home document), else the table.
  const navPhotos = useNavPhotos();

  const families = useMemo(() => resolveFamilies(collections), [collections]);

  /* The hovered collection's photo. With nothing hovered, or on "Tout", the
     whole shop: the table laid with everything (the home's opening photo),
     not the first family's — "Tout" over a juice read as juices only (28
     November 2026). */
  const ownerPhoto = hovered ? OWNER_PHOTOS[hovered] : undefined;
  const shown =
    collections.find(
      (c) => c.handle === hovered && (ownerPhoto || c.imageUrl),
    ) ?? null;
  const photo = shown
    ? { src: ownerPhoto ?? shown.imageUrl!, alt: shown.imageAlt }
    : { src: navPhotos.shop ?? tableImage, alt: "" };
  const photoHref = shown ? routes.collection(shown.handle) : routes.shop;

  const familyRows = Math.max(
    PHOTO_ROWS,
    Math.ceil(families.length / FAMILIES_PER_ROW) * FAMILY_ROWS,
  );

  const hover = (handle: string | null) => ({
    onMouseEnter: () => setHovered(handle),
    onFocus: () => setHovered(handle),
  });

  return (
    <div className="v2" onMouseLeave={() => setHovered(null)}>
      <section className="relative border-b border-sky bg-cream">
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          readout={false}
          subdivide={2}
          linesOnTop
        />
        <nav
          aria-label={dict.nav.shop}
          className="relative grid"
          style={{
            gridTemplateColumns: "var(--s-grid-columns)",
            gridTemplateRows: `repeat(${familyRows}, var(--s-cell-h))`,
          }}
        >
          {families.map(({ collection, children }, index) => (
            <div
              key={collection.handle}
              data-grid-hole
              className="flex min-w-0 flex-col gap-3 p-(--v2-pad)"
              style={{
                gridColumn: `${2 + (index % FAMILIES_PER_ROW) * FAMILY_SPAN} / span ${FAMILY_SPAN}`,
                gridRow: `${1 + Math.floor(index / FAMILIES_PER_ROW) * FAMILY_ROWS} / span ${FAMILY_ROWS}`,
              }}
            >
              <Link
                href={routes.collection(collection.handle)}
                className={familyClassName}
                onClick={onNavigate}
                {...hover(collection.handle)}
              >
                <span className={labelClassName}>{collection.title}</span>
              </Link>
              {children.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {children.map((child) => (
                    <li key={child.handle}>
                      <Link
                        href={routes.collection(child.handle)}
                        className={childClassName}
                        onClick={onNavigate}
                        {...hover(child.handle)}
                      >
                        <span className={labelClassName}>{child.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* The slots a family has not filled yet (Breads & Toast before
              its first product): one plain block each, not loose cells. */}
          {Array.from(
            {
              length:
                (familyRows / FAMILY_ROWS) * FAMILIES_PER_ROW - families.length,
            },
            (_, offset) => {
              const index = families.length + offset;
              return (
                <div
                  key={`empty-${index}`}
                  data-grid-hole
                  aria-hidden
                  style={{
                    gridColumn: `${2 + (index % FAMILIES_PER_ROW) * FAMILY_SPAN} / span ${FAMILY_SPAN}`,
                    gridRow: `${1 + Math.floor(index / FAMILIES_PER_ROW) * FAMILY_ROWS} / span ${FAMILY_ROWS}`,
                  }}
                />
              );
            },
          )}

          {/* The photo, and a plain block under it when a second line of
              families makes the panel taller. Always there, even before the
              catalogue has an image:
              the grid takes its holes when it mounts, and a block added later
              would get the cell rules drawn across it. The photo is inset
              by the cell padding, like the À propos menu's portraits. */}
          <Link
            href={photoHref}
            onClick={onNavigate}
            tabIndex={-1}
            aria-hidden
            data-grid-hole
            className="min-w-0 p-(--v2-pad)"
            style={{
              gridColumn: "14 / span 4",
              gridRow: `1 / span ${PHOTO_ROWS}`,
            }}
          >
            <span className="relative block h-full overflow-hidden">
              <Image
                key={typeof photo.src === "string" ? photo.src : "all"}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="25vw"
                className="nav-photo-settle object-cover"
              />
            </span>
          </Link>
          {familyRows > PHOTO_ROWS && (
            <div
              data-grid-hole
              aria-hidden
              style={{
                gridColumn: "14 / span 4",
                gridRow: `${PHOTO_ROWS + 1} / span ${familyRows - PHOTO_ROWS}`,
              }}
            />
          )}
        </nav>
      </section>
      {/* The band that closes the panel, as under the hero: the rule above,
          then a --grid-band of page with the spines running through — the
          brand's mirror of the navbar's own band. "Tous les produits" in it,
          at the right of the families. */}
      <div className="relative bg-cream" style={{ height: "var(--grid-band)" }}>
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          cells={false}
          readout={false}
          subdivide={2}
          topRule={false}
        />
        <div
          className="relative grid h-full"
          style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
        >
          <div className="col-[2/span_12] flex min-w-0 items-center justify-end px-(--v2-pad)">
            {/* The site's sky button, as under the home's carousels (30
                November 2026): the panel's way into the whole shop. */}
            <Link
              href={routes.shop}
              className="group inline-flex"
              onClick={onNavigate}
              {...hover(null)}
            >
              <span className="border border-sky bg-sky px-3 py-2 transition-colors duration-500 group-hover:bg-cream">
                <span className="text-button inline-flex items-center gap-2">
                  {dict.nav.all}
                  <span
                    aria-hidden
                    className="transition-transform duration-500 group-hover:translate-x-1.5"
                  >
                    &rarr;
                  </span>
                </span>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
