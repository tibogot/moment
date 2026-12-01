"use client";

import { useMemo, useState, type CSSProperties } from "react";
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
import firstImage from "@/public/images/svitlana.jpg";
import secondImage from "@/public/images/nicole-herrero.jpg";
import tableImage from "@/public/images/moment-table.jpg";
import sandwichesImage from "@/public/images/moment-sandwiches.jpg";
import sweetPotsImage from "@/public/images/moment-sweet-pots.jpg";

type Photo = string | StaticImageData;

export type NavListItem = {
  key: string;
  label: string;
  href: string;
  photo: Photo;
  /** Smaller links on the same row: a family's sub-categories. */
  children?: { label: string; href: string }[];
};

/** Rows of cells the panel takes: three (~325px at 1440). */
const ROWS = 3;

/**
 * The navbar's menus as one template (30 November 2026, behind Navbar's
 * NAV_MENUS switch; ShopNavMenu and AboutNavMenu are the other setting).
 *
 *   left   the links in the cards' title style (text-card-title, ~22px at
 *          1440 — 1 December 2026: at text-heading, ~34px, the children
 *          outweighed the bar's 12px they sit under), one a row, each row
 *          filled sky
 *          on hover — cells 1–8; a family's sub-categories small at the
 *          row's right end
 *   right  one photograph, cells 10–16, that follows the hovered link
 *
 * The list from the top of the panel, its first row under the navbar.s
 * rule (1 December 2026: centred, it floated). Four rows of cells tall,
 * the frame.s lines drawn; the page behind under
 * the cream veil (Navbar).
 */
export function NavListMenu({
  label,
  items,
  rest,
  onNavigate,
}: {
  /** The menu's accessible name. */
  label: string;
  items: NavListItem[];
  /** The photo with nothing hovered. */
  rest: Photo;
  onNavigate?: () => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const photo = items.find((item) => item.key === hovered)?.photo ?? rest;

  return (
    <div
      className="v2"
      // The carousels' card title size (ProductCarouselCells).
      style={
        {
          "--card-title": "max(19px, calc(var(--s-cell-h) * 0.2))",
        } as CSSProperties
      }
      onMouseLeave={() => setHovered(null)}
    >
      <section className="relative border-b border-sky bg-cream">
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
            className="col-[2/span_8] row-[1/span_3] flex min-w-0 flex-col justify-start"
          >
            <ul>
              {items.map((item) => (
                <li
                  key={item.key}
                  onMouseEnter={() => setHovered(item.key)}
                  onFocus={() => setHovered(item.key)}
                  className="flex items-baseline justify-between gap-6 border-b border-sky px-(--v2-pad) py-[1svh] transition-colors duration-300 hover:bg-sky focus-within:bg-sky"
                >
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className="text-card-title min-w-0 truncate"
                  >
                    {item.label}
                  </Link>
                  {item.children && item.children.length > 0 && (
                    <span className="flex shrink-0 flex-wrap justify-end gap-x-4 gap-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={onNavigate}
                          className="text-caption transition-opacity hover:opacity-60"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* The photograph of the hovered link, faded in. Decorative: the
              links carry the meaning. */}
          <div
            aria-hidden
            data-grid-hole
            className="col-[11/span_7] row-[1/span_3] min-w-0 p-(--v2-pad)"
          >
            <div className="relative h-full overflow-hidden">
              <Image
                key={typeof photo === "string" ? photo : photo.src}
                src={photo}
                alt=""
                fill
                sizes="45vw"
                className="nav-photo-in object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * The owners' photos for two sub-categories (their PDF, page 7), before a
 * collection's own Shopify image — as in ShopNavMenu.
 */
const OWNER_PHOTOS: Record<string, StaticImageData> = {
  "sweet-pots": sweetPotsImage,
  "bagels-sandwiches": sandwichesImage,
};

/** "Nos produits": all the products, then the owners' six families. */
export function ShopListMenu({
  collections,
  onNavigate,
}: {
  collections: ShopifyCollection[];
  onNavigate?: () => void;
}) {
  const dict = useDictionary();
  const navPhotos = useNavPhotos();
  const rest = navPhotos.shop ?? tableImage;
  const items = useMemo<NavListItem[]>(
    () => [
      { key: "all", label: dict.nav.all, href: routes.shop, photo: rest },
      ...resolveFamilies(collections).map(({ collection, children }) => ({
        key: collection.handle,
        label: collection.title,
        href: routes.collection(collection.handle),
        // The family's image (its own, else its first product's), else an
        // owner's photo of one of its sub-categories, else the table.
        photo:
          collection.imageUrl ??
          children.map((child) => OWNER_PHOTOS[child.handle]).find(Boolean) ??
          rest,
        children: children.map((child) => ({
          label: child.title,
          href: routes.collection(child.handle),
        })),
      })),
    ],
    [collections, dict.nav.all, rest],
  );

  return (
    <NavListMenu
      label={dict.nav.shop}
      items={items}
      rest={rest}
      onNavigate={onNavigate}
    />
  );
}

/** "À propos": the story, how it works, contact, news. */
export function AboutListMenu({ onNavigate }: { onNavigate?: () => void }) {
  const dict = useDictionary();
  const aboutNav = useAboutNav();
  const navPhotos = useNavPhotos();
  const first = navPhotos.aboutFirst ?? firstImage;
  const second = navPhotos.aboutSecond ?? secondImage;
  // Four links, the two Studio photos in turn.
  const items: NavListItem[] = aboutNav.map(({ key, href }, index) => ({
    key,
    label: dict.aboutNav[key],
    href,
    photo: index % 2 === 0 ? first : second,
  }));

  return (
    <NavListMenu
      label={dict.nav.about}
      items={items}
      rest={first}
      onNavigate={onNavigate}
    />
  );
}
