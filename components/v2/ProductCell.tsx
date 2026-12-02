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
  /** "Promo": the badge on the photo of a product on sale. */
  saleLabel?: string;
  dietLabels: DietLabels;
  /** The juice cans' line under the name: "Cold Pressed Juice". */
  juiceLabel: string;
  /** The `sizes` hint for the photo, from the card's width in its grid. */
  sizes: string;
  /**
   * The first row of a grid, on screen as the page opens: the photo loads
   * at once instead of lazily (2 December 2026, the speed pass).
   */
  eager?: boolean;
  /** Receives the click first — the carousel cancels it after a drag. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * A product on the page's 16 / 12 / 4 grid (28 November 2026, from the home's
 * carousel, where it was born): a title row one cell high — name, a few
 * words, the price — then the photo in the rows under it, inset by the cell
 * padding. The card is as many cells wide and rows tall as its parent makes
 * it, and draws its own framed box inside them (see below), so it can move
 * — in the carousel — or re-column — in the shop — and keep it.
 *
 * Render it inside an element with the `group relative` classes (the photo's
 * zoom on hover); the box carries `collection-card` (the sky fill on hover,
 * globals.css). The title size is `--card-title`, which the parent sets: the
 * shop tweens it between its two views.
 *
 * No diet badges on the photo: the code under the name says it.
 */
export function ProductCell({
  product,
  soldOutLabel,
  saleLabel,
  dietLabels,
  juiceLabel,
  sizes,
  eager = false,
  onClick,
}: ProductCellProps) {
  /*
   * A box of its own (28 November 2026): framed, and set inside its cells by
   * the grid's padding on every side, so two cards stand a padding-wide gap
   * apart instead of sharing a rule — a name can no longer read as the
   * caption of the photo above it, and the rows breathe. The boxes still
   * start and end on the grid's columns, a padding in, like the text.
   */
  return (
    <div className="h-full p-(--v2-pad)">
      <Link
        href={routes.product(product.handle)}
        onClick={onClick}
        // Opaque (1 December 2026): while the shop's filters animate the
        // grid (Flip), cards cross over one another, and a see-through box
        // showed the ones behind. The sky hover still wins (globals.css).
        className="collection-card flex h-full flex-col border border-sky bg-cream transition-colors duration-500"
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
        {/* A cell and a quarter high, padded on every side (29 November
            2026: a cell left the code pressed under a two-line name). The
            card keeps its whole rows; only its inner rule moves down, the
            photo giving up the quarter. */}
        {/* Three quarters of a cell on a phone (30 November 2026): the card
            is two cells wide there and two rows and a half tall, so the
            photo under the name stays about square; the code and the price
            share the block's last line. */}
        <div className="flex h-[calc(var(--s-cell-h)*0.75)] shrink-0 flex-col overflow-hidden p-(--v2-pad) md:h-[calc(var(--s-cell-h)*1.25)]">
          <h3 className="text-card-title line-clamp-2 -mt-[0.2em] shrink-0 pt-[0.2em]">
            {product.title}
          </h3>
          {/* One line with the price on a phone; from a tablet the wrapper
              steps aside (contents) and the price drops to the foot. */}
          <div className="mt-auto flex min-w-0 items-baseline justify-between gap-2 md:contents">
            {showsDietCode(product.productType) ? (
              <DietCode
                tags={product.tags ?? []}
                productType={product.productType}
                labels={dietLabels}
                className="text-card-meta block min-w-0 shrink-0 truncate md:mt-2.5 md:max-lg:mt-1.5 lg:max-[80rem]:mt-1.5"
              />
            ) : (
              <span className="text-card-meta block min-w-0 truncate md:mt-2.5 md:max-lg:mt-1.5 lg:max-[80rem]:mt-1.5">
                {juiceLabel}
              </span>
            )}
            {/* On sale: the old price struck through beside it (30 November
              2026). */}
            <span className="text-card-price mt-auto shrink-0 max-md:ml-auto">
              {product.displayPrice}
              {product.displayCompareAtPrice && (
                <del className="ml-2 line-through opacity-50">
                  {product.displayCompareAtPrice}
                </del>
              )}
            </span>
          </div>
        </div>
        {/* A rule between the name and the photo, inside the box (28
            November 2026): with the boxes apart it can no longer be taken
            for the line between two cards. Cream on hover, like the frame. */}
        <span
          aria-hidden
          className="collection-card__rule block h-(--grid-line) shrink-0"
        />
        {/* The photo: the rest of the box, inset by the padding. */}
        <div className="min-h-0 flex-1 p-(--v2-pad)">
          <div className="collection-card__image relative h-full w-full overflow-hidden">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.imageAlt}
                fill
                sizes={sizes}
                loading={eager ? "eager" : undefined}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}
            {!product.availableForSale ? (
              <span className="text-badge absolute top-3 left-3 bg-cream px-2 py-1">
                {soldOutLabel}
              </span>
            ) : (
              product.onSale &&
              saleLabel && (
                <span className="text-badge absolute top-3 left-3 bg-cream px-2 py-1">
                  {saleLabel}
                </span>
              )
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
