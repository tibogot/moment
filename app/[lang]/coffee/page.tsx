import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { PageIntroContent } from "@/components/v2/PageIntroGrid";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { DrinkCarouselCells } from "@/components/v2/DrinkCarouselCells";
import { DrinkTickerCells } from "@/components/v2/DrinkTickerCells";
import { PhotoGridSection } from "@/components/v2/PhotoGridSection";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getCoffeePageImages } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";
import { getProducts } from "@/lib/shopify/products";
import type { ShopifyProduct } from "@/lib/shopify/queries";

/**
 * What the counter brings (1 December 2026): Moment's own products from
 * Shopify — their two lattes, then everything in Desserts & Sweets (the cakes
 * on the counter in their photo). Names, photos and lines in the visitor's
 * language, straight from the store; shown as a menu, no price or link.
 */
const COUNTER_DRINKS = ["cafe-latte", "matcha-latte"];
const COUNTER_TYPE = "Desserts & Sweets";

function counterProducts(products: ShopifyProduct[]) {
  const drinks = COUNTER_DRINKS.map((handle) =>
    products.find((product) => product.handle === handle),
  );
  const sweets = products.filter(
    (product) => product.productType === COUNTER_TYPE,
  );
  return [...drinks, ...sweets]
    .filter((product): product is ShopifyProduct =>
      Boolean(product?.imageUrl),
    )
    .map((product) => ({
      name: product.title,
      line: product.shortDescription || product.description,
      image: product.imageUrl as string,
    }));
}

/** The Studio's photo for a slot, or the built-in one while it is empty. */
function photo(image: SanityImage | null, fallback: string, width = 1600) {
  return image ? urlFor(image).width(width).auto("format").url() : fallback;
}

export const generateMetadata = localizedMetadata("coffee", {
  path: routes.coffee,
});

/**
 * The coffee counter (27 November 2026). Not a café people walk into, as the
 * site first said: the owners bring the counter, a barista and their
 * equipment to an event. Their text, two photos from the Studio and a booking
 * form, on the same layout as /events.
 */
export default async function CoffeePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, images, availability, products] = await Promise.all([
    getDictionary(locale),
    getCoffeePageImages(),
    getDeliveryAvailability(),
    getProducts(locale),
  ]);

  const drinks = counterProducts(products);

  return (
    <>
      <div className="v2">
        {/* A full-screen photograph first, as the home's (1 December 2026):
            the counter, white type at its foot and the frame's lines;
            the page's title and photos follow under it unchanged. */}
        <PhotoHero
          signature=""
          lead=""
          image={photo(
            images.first,
            "/images/moment-coffee-counter.jpg",
            2400,
          )}
          // White type (1 December 2026), over a shade rising from the foot.
          tone="dark"
          caption={{
            title: dict.pageIntro.coffee.heroTitle,
            text: dict.pageIntro.coffee.heroText,
          }}
        />
        {/* Two photographs staggered, each as many rows as columns so both
            are 3/4 portraits, on the page grid (16 / 12 / 4 cells, like the
            home and the FAQ). Cells, columns · rows:
              mobile 4 × 8     1–4 · 1–4       2–4 · 5–7
              tablet 12 × 12   1–6 · 1–6       7–12 · 5–10
              desktop 16 × 14  1–8 · 1–8       11–16 · 7–12 */}
        {/* One section: title and lead, then the photographs in the cells,
            a single rule between them. */}
        <PhotoGridSection
          header={
            <PageIntroContent
              title={dict.pageIntro.coffee.title}
              lead={dict.pageIntro.coffee.lead}
            />
          }
          rowsClassName="[--rows:8] md:[--rows:12] lg:[--rows:14]"
          photos={[
            {
              // The owners' counter, from Studio → Page Comptoir café.
              src: photo(images.first, "/images/moment-coffee-counter.jpg"),
              alt: "",
              className:
                "col-[2/span_4] row-[1/span_4] md:col-[2/span_6] md:row-[1/span_6] lg:col-[2/span_8] lg:row-[1/span_8]",
            },
            {
              src: photo(images.second, "/images/dan-smedley.jpg"),
              alt: "",
              className:
                "col-[3/span_3] row-[5/span_3] md:col-[8/span_6] md:row-[5/span_6] lg:col-[12/span_6] lg:row-[7/span_6]",
            },
          ]}
        />
      </div>

      {/* What the counter pours (1 December 2026, a trial): a menu as the
          home's carousel, before the form. */}
      <div className="v2">
        <DrinkCarouselCells
          label={dict.coffeeDrinks.label}
          heading={dict.coffeeDrinks.heading}
          lead={dict.coffeeDrinks.lead}
          drinks={drinks}
          prevLabel={dict.coffeeDrinks.prev}
          nextLabel={dict.coffeeDrinks.next}
        />
        {/* The same drinks as a ticker (1 December 2026, a second trial to
            compare): a loop that answers hover, drag and scroll, sky cards. */}
        <DrinkTickerCells
          label={dict.coffeeDrinks.label}
          heading={dict.coffeeDrinks.heading}
          lead={dict.coffeeDrinks.lead}
          drinks={drinks}
        />
      </div>

      {/* The booking form the owners asked for (27 November 2026): private or
          professional, date, guests, place, service hours. */}
      <ContactForm variant="coffee" leadTimeDays={availability.leadTimeDays} />

      <Footer />
    </>
  );
}
