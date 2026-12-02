import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { CellGrid } from "@/components/v2/CellGrid";
import { PageIntroContent } from "@/components/v2/PageIntroGrid";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ProductGrid } from "@/components/ProductGrid";
import { ShopSearchGrid } from "@/components/ShopSearchGrid";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getCollections } from "@/lib/shopify/collections";
import { getProducts } from "@/lib/shopify/products";
import { getZoneTable } from "@/lib/shopify/zones";
import { OrderRulesNote } from "@/components/OrderRulesNote";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, graph, shopSchema } from "@/lib/schema";
import { interpolate } from "@/lib/i18n/dictionaries";
import { maxDeliveryDistanceKm } from "@/lib/delivery/zones";
import { BelgiumMap } from "@/components/v2/BelgiumMap";

export const generateMetadata = localizedMetadata("shop", {
  path: routes.shop,
});

export default async function ShopPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = toLocale(lang);
  const dict = await getDictionary(locale);
  const [products, collections, zones] = await Promise.all([
    getProducts(locale),
    getCollections(locale),
    getZoneTable(),
  ]);

  // Shopify seeds every store with a "frontpage" collection; it isn't a real
  // category, so keep it out of the filter row.
  const visibleCollections = collections.filter(
    (collection) => collection.handle !== "frontpage",
  );

  const seo = dict.shop.seo;

  return (
    <>
      <JsonLd
        data={graph(
          shopSchema(
            locale,
            dict.shop.title,
            dict.meta.shop.description,
            products,
          ),
          breadcrumbSchema(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.nav.shop, path: routes.shop },
          ]),
        )}
      />
      {/* On the page's 16 / 12 / 4 grid since 28 November 2026, like the FAQ
          and Où nous trouver: the frame (the navbar's rule, the two spines),
          the title and lead on the cells, the order rules and the filters
          between the spines, then the cards — each one whole cells
          (ProductGrid, ProductCell). */}
      <div className="v2">
        <section
          className="relative w-full bg-cream"
          style={{ paddingTop: "var(--grid-band)" }}
        >
          {/* Lines over the content (1 December 2026): the list's rows are
              opaque cream (for the Flip), and drawn under them the frame's
              two side lines vanished in the list view. */}
          <CellGrid
            lineClassName="bg-sky"
            subdivide={2}
            cells={false}
            readout={false}
            bottomBand="0px"
            linesOnTop
          />
          {/* The headline size, not the display one (30 November 2026, a
              trial): "NOS PRODUITS" at display size read too big. The lead
              under it on the left, aligned with the title. */}
          <PageIntroContent
            title={dict.shop.title}
            lead={dict.shop.lead}
            size="intro"
            leadSide="left"
            top="tight"
            // Tighter (1 December 2026): title, lead and the order rules
            // under them read as one block before the filters.
            compact
          />
          <div
            className="relative grid pb-(--space-section) md:pb-[14svh]"
            style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
          >
            {/* The cards are h3s; this keeps the outline h1 → h2 → h3 for
                search engines and screen readers without a visible label. */}
            <h2 className="sr-only">{dict.shop.productsHeading}</h2>
            {/* Minimums and fees up front, not first met in the cart. */}
            <OrderRulesNote
              locale={locale}
              dict={dict}
              zones={zones}
              className="col-[2/-2] px-(--v2-pad) pb-[4svh]"
            />
            <Suspense
              fallback={
                <ProductGrid
                  products={products}
                  collections={visibleCollections}
                />
              }
            >
              <ShopSearchGrid
                products={products}
                collections={visibleCollections}
              />
            </Suspense>
          </div>
        </section>

        {/* What the shop is and where it delivers, in words: the page was all
            product names, and nothing on the site named a commune but Forest
            (audit, 26 November 2026). The radius is the live zone table's.
            Text on the left half, the communes on the right half. */}
        <section className="relative w-full bg-cream">
          <CellGrid
            lineClassName="bg-sky"
            subdivide={2}
            cells={false}
            readout={false}
            bands={false}
          />
          <div
            className="relative grid gap-y-(--space-block) pt-(--space-section) pb-(--space-section) md:gap-y-[6svh] md:pt-[10svh] md:pb-[14svh]"
            style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
          >
            <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_6] lg:col-[2/span_8]">
              <h2 className="text-title">{seo.heading}</h2>
              <p className="text-body mt-6 max-w-[62ch]">{seo.body}</p>
              {/* Belgium and the delivery bands round the atelier, from the
                  live zone table (30 November 2026). */}
              <div className="mt-[4svh] max-w-[18rem] md:max-w-[22rem]">
                <BelgiumMap
                  radiiKm={zones.zones.flatMap((zone) =>
                    zone.maxDistanceKm ? [zone.maxDistanceKm] : [],
                  )}
                  ringLabel={seo.mapRing}
                  label={seo.mapLabel}
                  atelierLabel={seo.mapAtelier}
                />
              </div>
            </div>
            <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[8/span_6] lg:col-[10/span_8]">
              <h3 className="text-label">{seo.communesHeading}</h3>
              <ul className="text-body-small mt-4 columns-2 gap-x-6">
                {seo.communes.map((commune) => (
                  <li key={commune}>{commune}</li>
                ))}
              </ul>
              <p className="text-body-small mt-6">
                {interpolate(seo.beyond, {
                  km: maxDeliveryDistanceKm(zones),
                  towns: seo.towns,
                })}
              </p>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
}
