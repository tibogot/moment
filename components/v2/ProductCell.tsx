import type { MouseEvent } from "react";
import { CdnImage as Image } from "@/components/CdnImage";
import type { DietLabels } from "@/components/DietBadges";
import { DietCode, showsDietCode } from "@/components/DietCode";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { routes } from "@/lib/routes";
import type { ShopifyProduct } from "@/lib/shopify/queries";

type ProductCellProps = {
  product: ShopifyProduct;
  soldOutLabel: string;
  dietLabels: DietLabels;
  /** The juice cans' line under the name: "Cold Pressed Juice". */
  juiceLabel: string;
  /** The `sizes` hint for the photo, from the card's width in its grid. */
  sizes: string;
  /** Receives the click first — the carousel cancels it after a drag. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /**
   * Rules along the top and the bottom: for cards in rows with a gap between
   * them (the shop), each row then a ruled band of its own. Off in the
   * carousel, which sits on its section's own lines — the card's rules turn
   * cream on hover, and a second one there read as a cream gap between the
   * fill and the line (28 November 2026).
   */
  rowRules?: boolean;
};

/**
 * A product on the page's 16 / 12 / 4 grid (28 November 2026, from the home's
 * carousel, where it was born): a title row one cell high — name, a few
 * words, the price — then the photo in the rows under it, inset by the cell
 * padding. The card is as many cells wide and rows tall as its parent makes
 * it; it draws its own rules, centred on the grid lines (its right edge
 * and its bottom), so it can move — in the carousel —
 * or re-column — in the shop — and keep them.
 *
 * Render it inside an element with the `collection-card group relative`
 * classes (the sky fill on hover, globals.css). The title size is
 * `--card-title`, which the parent sets: the shop tweens it between its two
 * views.
 *
 * No diet badges on the photo: the code under the name says it.
 */
export function ProductCell({
  product,
  soldOutLabel,
  dietLabels,
  juiceLabel,
  sizes,
  onClick,
  rowRules = false,
}: ProductCellProps) {
  return (
    <>
      <Link
        href={routes.product(product.handle)}
        onClick={onClick}
        className="flex h-full flex-col"
      >
        {/* Laid out as the owners' labels without their small print (28
            November 2026): the name in bold capitals; under it, in Owners
            Medium, the can's line — "Cold Pressed Juice" for the juices — or
            the diet code, "(gf, v)", for the rest; and at the foot, where the
            label prints "250 ml", the price. The ingredients are on the
            product page (and on the label in the photo). One cell high: a
            notch smaller on a tablet and on small laptops (up to 1280px),
            whose cells are, so a two-line name still leaves room for the
            price. */}
        <div className="flex h-(--s-cell-h) shrink-0 flex-col overflow-hidden p-(--v2-pad)">
          <h3 className="font-owners-narrow-bold line-clamp-2 shrink-0 text-(length:--card-title) leading-[0.9] uppercase md:max-lg:text-[16px] lg:max-[80rem]:text-[length:calc(var(--s-cell-h)*0.18)]">
            {product.title}
          </h3>
          {showsDietCode(product.productType) ? (
            <DietCode
              tags={product.tags ?? []}
              productType={product.productType}
              labels={dietLabels}
              className="mt-1 block shrink-0 text-[14px] leading-none md:max-lg:mt-0.5 md:max-lg:text-[13px] lg:max-[80rem]:mt-0.5 lg:max-[80rem]:text-[12px]"
            />
          ) : (
            <span className="font-owners-medium mt-1 block shrink-0 text-[14px] leading-none md:max-lg:mt-0.5 md:max-lg:text-[13px] lg:max-[80rem]:mt-0.5 lg:max-[80rem]:text-[12px]">
              {juiceLabel}
            </span>
          )}
          <span className="font-owners-medium mt-auto shrink-0 text-[14px] leading-none md:max-lg:text-[13px] lg:max-[80rem]:text-[12px]">
            {product.displayPrice}
          </span>
        </div>
        {/* The photo: the rows under the title, inset by the cell's padding.
            (Edge to edge was tried on 25 November 2026.) */}
        <div className="min-h-0 flex-1 p-(--v2-pad)">
          <div className="collection-card__image relative h-full w-full overflow-hidden">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.imageAlt}
                fill
                sizes={sizes}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}
            {!product.availableForSale && (
              <span className="font-owners-medium absolute top-3 left-3 bg-cream px-2 py-1 text-[10px] uppercase">
                {soldOutLabel}
              </span>
            )}
          </div>
        </div>
      </Link>
      {/* The card's rules, centred on the lines like the grid's: on its
          right edge, and along its top and bottom when asked. None between the name
          and the photo (28 November 2026): with rows of cards, that rule
          looked like the one between two cards, and a name read as the
          caption of the photo above it. One card, one box. */}
      <span
        aria-hidden
        className="collection-card__rule pointer-events-none absolute inset-y-0 right-0 w-(--grid-line) translate-x-1/2"
      />
      {rowRules && (
        <>
          <span
            aria-hidden
            className="collection-card__rule pointer-events-none absolute inset-x-0 top-0 h-(--grid-line) -translate-y-1/2"
          />
          <span
            aria-hidden
            className="collection-card__rule pointer-events-none absolute inset-x-0 bottom-0 h-(--grid-line) translate-y-1/2"
          />
        </>
      )}
    </>
  );
}
