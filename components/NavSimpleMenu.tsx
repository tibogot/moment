"use client";

import { useMemo, useState } from "react";
import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { useDictionary } from "@/components/LocaleProvider";
import { useAboutNav } from "@/components/AboutNavProvider";
import { useNavPhotos } from "@/components/NavPhotosProvider";
import { CellGrid } from "@/components/v2/CellGrid";
import { routes } from "@/lib/routes";
import { resolveFamilies } from "@/lib/shopify/nav-groups";
import type { ShopifyCollection } from "@/lib/shopify/queries";
// Moment's own photo (2 December 2026, the designer: no stock photo in
// the menu) — the boxes and the (m) tee — until the Studio has one.
import firstImage from "@/public/images/moment-delivery-boxes.jpg";
import tableImage from "@/public/images/moment-table.jpg";
import sandwichesImage from "@/public/images/moment-sandwiches.jpg";
import sweetPotsImage from "@/public/images/moment-sweet-pots.jpg";

type Photo = string | StaticImageData;

type Group = {
  key: string;
  label: string;
  href: string;
  photo?: Photo;
  children?: { label: string; href: string }[];
};

/** Rows of cells the panel takes: three (~325px at 1440). */
const ROWS = 3;

/* The bar's own type for the links (1 December 2026: the designer — links
   in a menu are links, set as the bar's), the light face for the
   sub-categories, the bar's underline on hover. */
const LINK = "text-button group inline-block";
const LABEL = "animated-underline";
const CHILD = "text-caption transition-opacity hover:opacity-60";

/**
 * The navbar's menus in the manner of Grape & Fig's (1 December 2026, the
 * designer's reference; Navbar's NAV_MENUS "simple"): quiet links in the
 * bar's own type and one photograph on the right (1 December 2026: two
 * read as one too many).
 *
 *   cells 1–8    the links, in two columns; a family's sub-categories under
 *                it in the light face. No box round each family: the boxes
 *                were what made the first grid menu read as empty
 *   cells 9–10   left empty (1 December 2026: the drawn cells there read
 *                as empty boxes; only the frame's lines now)
 *   cells 14–16  the photograph, 3 cells by 3 rows — a 3:4 upright
 *                rectangle, the cells being 3:4 (2 December 2026, the
 *                designer: 4 by 3 made a square) — inset by the cell
 *                padding, framed by the grid's lines
 *
 * Three rows tall, then an empty band the bar's height with its rule (2
 * December 2026, the designer: symmetrical — the bar above, the band below,
 * as the site's sections); the page behind under the cream veil.
 */
function NavSimpleMenu({
  label,
  groups,
  photo,
  onNavigate,
  onHover,
}: {
  label: string;
  groups: Group[];
  photo: Photo;
  onNavigate?: () => void;
  onHover?: (key: string | null) => void;
}) {
  return (
    <div className="v2" onMouseLeave={() => onHover?.(null)}>
      <section
        className="relative border-b border-sky bg-cream"
        style={{ paddingBottom: "var(--grid-band)" }}
      >
        <CellGrid
          lineClassName="bg-sky"
          bands={false}
          cells={false}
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
            aria-label={label}
            data-grid-hole
            className="col-[2/span_8] row-[1/span_3] min-w-0 p-(--v2-pad)"
          >
            <ul className="columns-2 gap-x-(--v2-pad)">
              {groups.map((group) => (
                <li
                  key={group.key}
                  className="mb-4 break-inside-avoid"
                  onMouseEnter={() => onHover?.(group.key)}
                  onFocus={() => onHover?.(group.key)}
                >
                  <Link
                    href={group.href}
                    onClick={onNavigate}
                    className={LINK}
                  >
                    <span className={LABEL}>{group.label}</span>
                  </Link>
                  {group.children && group.children.length > 0 && (
                    <ul className="mt-1.5 flex flex-col gap-1">
                      {group.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={onNavigate}
                            className={CHILD}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* The photograph, 3 cells by 3 rows: upright. Decorative: the
              links carry the meaning. */}
          <div
            aria-hidden
            data-grid-hole
            className="col-[15/span_3] row-[1/span_3] min-w-0 p-(--v2-pad)"
          >
            <div className="relative h-full overflow-hidden">
              <Image
                key={typeof photo === "string" ? photo : photo.src}
                src={photo}
                alt=""
                fill
                sizes="19vw"
                className="nav-photo-in object-cover"
              />
            </div>
          </div>
        </div>
        {/* The empty band's rule, where the cells end. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 h-(--grid-line) bg-sky"
          style={{ bottom: "var(--grid-band)" }}
        />
      </section>
    </div>
  );
}

/** The owners' photos for two sub-categories (their PDF, page 7). */
const OWNER_PHOTOS: Record<string, StaticImageData> = {
  "sweet-pots": sweetPotsImage,
  "bagels-sandwiches": sandwichesImage,
};

/**
 * "Nos produits": all the products, then the owners' six families with their
 * sub-categories. The photo follows the hovered family (its own image, else
 * its first product's, else an owner's photo of one of its sub-categories);
 * at rest, the menu's photo from the Studio.
 */
export function ShopSimpleMenu({
  collections,
  onNavigate,
}: {
  collections: ShopifyCollection[];
  onNavigate?: () => void;
}) {
  const dict = useDictionary();
  const navPhotos = useNavPhotos();
  const rest = navPhotos.shop ?? tableImage;
  const [hovered, setHovered] = useState<string | null>(null);

  const groups = useMemo<Group[]>(
    () => [
      { key: "all", label: dict.nav.all, href: routes.shop },
      ...resolveFamilies(collections).map(({ collection, children }) => ({
        key: collection.handle,
        label: collection.title,
        href: routes.collection(collection.handle),
        photo:
          collection.imageUrl ??
          children.map((child) => OWNER_PHOTOS[child.handle]).find(Boolean),
        children: children.map((child) => ({
          label: child.title,
          href: routes.collection(child.handle),
        })),
      })),
    ],
    [collections, dict.nav.all],
  );

  const hoveredPhoto = groups.find((g) => g.key === hovered)?.photo;

  return (
    <NavSimpleMenu
      label={dict.nav.shop}
      groups={groups}
      photo={hoveredPhoto ?? rest}
      onNavigate={onNavigate}
      onHover={setHovered}
    />
  );
}

/** "À propos": the story, how it works, contact, news; the Studio's first photo. */
export function AboutSimpleMenu({ onNavigate }: { onNavigate?: () => void }) {
  const dict = useDictionary();
  const aboutNav = useAboutNav();
  const navPhotos = useNavPhotos();
  const groups: Group[] = aboutNav.map(({ key, href }) => ({
    key,
    label: dict.aboutNav[key],
    href,
  }));

  return (
    <NavSimpleMenu
      label={dict.nav.about}
      groups={groups}
      photo={navPhotos.aboutFirst ?? firstImage}
      onNavigate={onNavigate}
    />
  );
}
