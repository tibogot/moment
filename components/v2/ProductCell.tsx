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
   * The rule along the bottom: for cards stacked in rows (the shop). Off in
   * the carousel, which sits on its section's own bottom line — the card's
   * rules turn cream on hover, and a second one there read as a cream gap
   * between the fill and the line (28 November 2026).
   */
  bottomRule?: boolean;
};

/**
 * A product on the page's 16 / 12 / 4 grid (28 November 2026, from the home's
 * carousel, where it was born): a title row one cell high — name, a few
 * words, the price — then the photo in the rows under it, inset by the cell
 * padding. The card is as many cells wide and rows tall as its parent makes
 * it; it draws its own rules, centred on the grid lines (under the title,
 * along its right edge and its bottom), so it can move — in the carousel —
 * or re-column — in the shop — and keep them.
 *
 * Render it inside an element with the `collection-card group relative`
 * classes (the sky fill on hover, globals.css). The title size is
 * `--card-title`, which the parent sets: the shop tweens it between its two
 * views. `.product-cell__words` is hidden in the shop's index view.
 *
 * Under the name, as on the owners' labels (28 November 2026): the diet code
 * in Owners Medium — "(gf, v)" — with the price on its line, then the
 * ingredients in Archivo. No badges on the photo any more: the code says it.
 */
export function ProductCell({
  product,
  soldOutLabel,
  dietLabels,
  juiceLabel,
  sizes,
  onClick,
  bottomRule = false,
}: ProductCellProps) {
  return (
    <>
      <Link
        href={routes.product(product.handle)}
        onClick={onClick}
        className="flex h-full flex-col"
      >
        {/* Title row: one cell high. */}
        {/* Laid out as the owners' labels (28 November 2026): the name in
            bold capitals; under it, in Owners Medium, the can's line —
            "Cold Pressed Juice" for the juices — or the diet code, "(gf, v)",
            for the rest; the ingredients in Archivo; and at the foot, where
            the label prints "250 ml", the price in Owners Medium. A product
            with neither line (a cake) goes straight to its ingredients. */}
        {/* --card-head-rows rows high: 2 where the ingredients show (the
            four lines need them below 1920px), 1 in the narrow two-cell
            cards (the shop's list view, phones), which drop the ingredients. */}
        <div className="flex h-[calc(var(--s-cell-h)*var(--card-head-rows,2))] shrink-0 flex-col overflow-hidden p-(--v2-pad)">
          <h3 className="font-owners-narrow-bold line-clamp-2 shrink-0 text-(length:--card-title) leading-[0.95] uppercase">
            {product.title}
          </h3>
          {showsDietCode(product.productType) ? (
            <DietCode
              tags={product.tags ?? []}
              productType={product.productType}
              labels={dietLabels}
              className="mt-2.5 block shrink-0 text-[14px] leading-tight"
            />
          ) : (
            <span className="font-owners-medium mt-2.5 block shrink-0 text-[14px] leading-tight">
              {juiceLabel}
            </span>
          )}
          {/* The ingredients, as on the label (custom.ingredients, the
              product page's "Ingrédients"); else the "Accroche"
              (custom.short_description), else the start of the description. */}
          <p className="product-cell__words font-archivo-light mt-2 line-clamp-3 min-h-0 text-[15px] leading-snug">
            {product.ingredients ||
              product.shortDescription ||
              product.description}
          </p>
          <span className="font-owners-medium mt-auto shrink-0 pt-1 text-[14px] leading-tight">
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
      {/* The card's rules, centred on the lines like the grid's: under the
          title, on its right edge, and along its bottom when asked. */}
      <span
        aria-hidden
        className="collection-card__rule pointer-events-none absolute inset-x-0 h-(--grid-line) -translate-y-1/2"
        style={{ top: "calc(var(--s-cell-h) * var(--card-head-rows, 2))" }}
      />
      <span
        aria-hidden
        className="collection-card__rule pointer-events-none absolute inset-y-0 right-0 w-(--grid-line) translate-x-1/2"
      />
      {bottomRule && (
        <span
          aria-hidden
          className="collection-card__rule pointer-events-none absolute inset-x-0 bottom-0 h-(--grid-line) translate-y-1/2"
        />
      )}
    </>
  );
}
