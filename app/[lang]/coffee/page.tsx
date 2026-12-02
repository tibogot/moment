import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { IntroCells } from "@/components/v2/IntroCells";
import { StoryCells } from "@/components/v2/StoryCells";
import { PhotoHero } from "@/components/v2/PhotoHero";
// import { DrinkCarouselCells } from "@/components/v2/DrinkCarouselCells";
import { DrinkTickerCells } from "@/components/v2/DrinkTickerCells";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getCoffeePageImages } from "@/lib/sanity/queries";
import { heroPhotoUrl, urlFor } from "@/lib/sanity/image";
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
    .filter((product): product is ShopifyProduct => Boolean(product?.imageUrl))
    .map((product) => ({
      name: product.title,
      line: product.shortDescription || product.description,
      image: product.imageUrl as string,
    }));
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
            its title is the page's h1 (the intro section with the title, the
            lead and two photos was removed the same day). */}
        <PhotoHero
          signature=""
          lead=""
          image={
            images.first
              ? heroPhotoUrl(images.first)
              : "/images/moment-coffee-counter.jpg"
          }
          blurDataURL={images.first?.lqip}
          // White type (1 December 2026), over a shade rising from the foot.
          tone="dark"
          // White lines with the transparent bar's white words (Navbar's
          // TRANSPARENT_NAV_TRIAL_PATHS), 1 December 2026.
          frame="cream"
          caption={{
            title: dict.pageIntro.coffee.heroTitle,
            text: dict.pageIntro.coffee.heroText,
          }}
        />
        {/* A text section under the hero, as the home's intro (1 December
            2026): a title, then Moment's own text and a line on what the
            cards under it show. The cards carry no header of their own. */}
        <IntroCells
          copy={{
            headline: dict.pageIntro.coffee.introTitle,
            body: [
              dict.pageIntro.coffee.lead,
              dict.pageIntro.coffee.introSecond,
            ],
          }}
        />
      </div>

      {/* What the counter brings, as a ticker of the photos alone (1
          December 2026, the designer's pick of three trials). The other two
          are kept, commented out: the carousel (cream cards) and the ticker
          with sky cards.
        <DrinkCarouselCells
          drinks={drinks}
          prevLabel={dict.coffeeDrinks.prev}
          nextLabel={dict.coffeeDrinks.next}
        />
        <DrinkTickerCells drinks={drinks} />
      */}
      <div className="v2">
        <DrinkTickerCells drinks={drinks} variant="photos" />
        {/* The counter's brands, and a way to the buffets (1 December
            2026): MOK Coffee and Matcha Mates, from Moment's own product
            descriptions; the events page for a table with the counter.
            A section of its own since 2 December 2026 (the designer: it
            read as a footnote), beside the Studio's second photo — Moment's
            counter photo until one is chosen. */}
        <StoryCells
          label={dict.coffeePartners.label}
          title={dict.coffeePartners.text}
          body={dict.coffeePartners.eventsText}
          src={
            images.second
              ? urlFor(images.second).width(1600).auto("format").url()
              : "/images/moment-coffee-counter.jpg"
          }
          link={{ href: routes.events, label: dict.coffeePartners.eventsLink }}
        />
      </div>

      {/* The booking form the owners asked for (27 November 2026): private or
          professional, date, guests, place, service hours. */}
      <ContactForm
        variant="coffee"
        // As the contact and collaborations pages (1 December 2026): the
        // heading across the grid, the steps as the FAQ's, the form full
        // width.
        joined
        stacked
        leadTimeDays={availability.leadTimeDays}
      />

      <Footer />
    </>
  );
}
