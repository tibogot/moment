import type { Metadata } from "next";
import { Fragment } from "react";
import { Footer } from "@/components/Footer";
import { CellGrid } from "@/components/v2/CellGrid";
import { ProductCell } from "@/components/v2/ProductCell";
import { PromoCell } from "@/components/v2/PromoCell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { getProducts } from "@/lib/shopify/products";
import type { ReactNode } from "react";

/**
 * Test bench (2 December 2026): the promo card among real products, as it
 * would sit in the shop — a season card third, the newsletter sixth, a piece
 * of advice tenth. Same grid and same rows as the shop (ProductGrid's
 * columns, `.product-list`). Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — promo card",
  robots: { index: false, follow: false },
};

const GRID_COLUMNS = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
const SIZES = "(max-width: 768px) 100vw, 25vw";

export default async function PromoCardBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, products] = await Promise.all([
    getDictionary(locale),
    getProducts(locale),
  ]);
  const shown = products.filter((product) => product.imageUrl).slice(0, 9);

  /** Index in the list → the promo card placed before that product. */
  const promos: Record<number, ReactNode> = {
    2: (
      <PromoCell
        variant="season"
        copy={dict.promo.season}
        href={routes.shop}
        image="/images/moment-table.jpg"
        sizes={SIZES}
      />
    ),
    4: (
      <PromoCell
        variant="newsletter"
        copy={dict.promo.newsletter}
        form={dict.home.newsletter}
      />
    ),
    7: (
      <PromoCell variant="advice" copy={dict.promo.advice} href={routes.faq} />
    ),
  };

  return (
    <>
      <div className="v2">
        <section
          className="relative w-full bg-cream"
          style={{ paddingTop: "var(--grid-band)" }}
        >
          <CellGrid
            lineClassName="bg-sky"
            subdivide={2}
            cells={false}
            readout={false}
            bottomBand="0px"
            linesOnTop
          />
          <div
            className="relative grid py-(--space-section) md:py-[10svh]"
            style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
          >
            <ul
              className={`product-list col-[2/-2] grid grid-flow-row-dense ${GRID_COLUMNS}`}
            >
              {shown.map((product, index) => (
                <Fragment key={product.id}>
                  {promos[index] && (
                    <li className="group relative col-span-2 md:col-span-1">
                      {promos[index]}
                    </li>
                  )}
                  <li className="group relative">
                    <ProductCell
                      product={product}
                      soldOutLabel={dict.product.soldOut}
                      saleLabel={dict.product.sale}
                      dietLabels={dict.shop.filters.tags}
                      juiceLabel={dict.product.juiceLabel}
                      sizes={SIZES}
                    />
                  </li>
                </Fragment>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
