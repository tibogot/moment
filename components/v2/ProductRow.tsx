import { CdnImage as Image } from "@/components/CdnImage";
import type { DietLabels } from "@/components/DietBadges";
import { DietCode, showsDietCode } from "@/components/DietCode";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { routes } from "@/lib/routes";
import type { ShopifyProduct } from "@/lib/shopify/queries";

type ProductRowProps = {
  product: ShopifyProduct;
  soldOutLabel: string;
  /** "Promo", under the price of a product on sale. */
  saleLabel?: string;
  dietLabels: DietLabels;
  /** The juice cans' line under the name: "Cold Pressed Juice". */
  juiceLabel: string;
};

/**
 * A product as a line of the shop's list (30 November 2026) — a menu rather
 * than smaller cards: shrunk to two cells, the grid's cards were tall boxes
 * with little in them. One row of the 16 / 12 / 4 grid high, its parts on
 * the cells:
 *
 *   desktop  photo 1 · name and code 5 · the Accroche 7 · price 2 · arrow 1
 *   tablet   photo 1 · name and code 4 · the Accroche 5 · price 2
 *   phone    photo 1 · name and code 2 · price 1
 *
 * The photo inset by the cell padding, as on the cards; a sky rule under
 * each line, the sky fill on hover. Render it inside a `group` element, for
 * the photo's zoom and the arrow.
 */
export function ProductRow({
  product,
  soldOutLabel,
  saleLabel,
  dietLabels,
  juiceLabel,
}: ProductRowProps) {
  return (
    <Link
      href={routes.product(product.handle)}
      className="grid h-(--s-cell-h) grid-cols-4 border-b border-sky bg-cream transition-colors duration-500 hover:bg-sky md:grid-cols-12 lg:grid-cols-16"
    >
      <div className="col-span-1 min-w-0 p-(--v2-pad)">
        <div className="relative h-full w-full overflow-hidden">
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              sizes="(min-width: 48rem) 10vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
          )}
        </div>
      </div>

      <div className="col-span-2 flex min-w-0 flex-col justify-center gap-2 p-(--v2-pad) md:col-span-4 lg:col-span-5">
        <h3 className="text-card-title line-clamp-2 -mt-[0.2em] pt-[0.2em]">
          {product.title}
        </h3>
        {showsDietCode(product.productType) ? (
          <DietCode
            tags={product.tags ?? []}
            productType={product.productType}
            labels={dietLabels}
            className="text-card-meta block"
          />
        ) : (
          <span className="text-card-meta block truncate">{juiceLabel}</span>
        )}
      </div>

      <p className="text-body-small hidden min-w-0 items-center p-(--v2-pad) md:col-span-5 md:flex lg:col-span-7">
        <span className="line-clamp-2">{product.shortDescription}</span>
      </p>

      <div className="col-span-1 flex min-w-0 flex-col items-end justify-center gap-2 p-(--v2-pad) text-right md:col-span-2">
        <span className="text-card-price">{product.displayPrice}</span>
        {product.displayCompareAtPrice && (
          <del className="text-card-price line-through opacity-50">
            {product.displayCompareAtPrice}
          </del>
        )}
        {!product.availableForSale ? (
          <span className="text-badge bg-cream px-2 py-1">{soldOutLabel}</span>
        ) : (
          product.onSale &&
          saleLabel && (
            <span className="text-badge bg-cream px-2 py-1">{saleLabel}</span>
          )
        )}
      </div>

      <span
        aria-hidden
        className="text-label hidden items-center justify-center transition-transform duration-500 group-hover:translate-x-1.5 lg:col-span-1 lg:flex"
      >
        &rarr;
      </span>
    </Link>
  );
}
