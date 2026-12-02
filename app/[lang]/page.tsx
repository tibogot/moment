import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { CalendarCells } from "@/components/v2/CalendarCells";
import { IntroCells } from "@/components/v2/IntroCells";
import { OfferTrio } from "@/components/v2/OfferCards";
import { FlipHeroReveal } from "@/components/v2/FlipHeroReveal";
import sweetPotsImage from "@/public/images/moment-sweet-pots.jpg";
import sandwichesImage from "@/public/images/moment-sandwiches.jpg";
import coffeeCounterImage from "@/public/images/moment-coffee-counter.jpg";
import saladsImage from "@/public/images/moment-salads-crate.jpg";
// Off the home since 1 December 2026 — see the note above La cuisine.
// import { PinnedStatement } from "@/components/v2/PinnedStatement";
import { OrderRulesNote } from "@/components/OrderRulesNote";
import { getZoneTable } from "@/lib/shopify/zones";
import { ProductCarouselCells } from "@/components/v2/ProductCarouselCells";
import { MonogramPatternSection } from "@/components/v2/MonogramPatternSection";
import { PinnedUnder } from "@/components/v2/PinnedUnder";
import { StoryCells } from "@/components/v2/StoryCells";
import {
  DEFAULT_LOCALE,
  isLocale,
  toLocale,
  type Locale,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { siteGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { getSiteDetails } from "@/lib/site-details";
import { heroPhotoUrl, urlFor } from "@/lib/sanity/image";
import { pick, type LocaleString } from "@/lib/sanity/locale";
import { getHomePageImages, getTestimonials } from "@/lib/sanity/queries";
import { TestimonialCells } from "@/components/v2/TestimonialCells";
import { WhyUsCells } from "@/components/v2/WhyUsCells";
// Off the home since 1 December 2026 — see the note above the footer below.
// import { NewsletterCells } from "@/components/v2/NewsletterCells";
import { SAMPLE_TESTIMONIALS } from "@/lib/testimonial-samples";
import { siteIsIndexable } from "@/lib/site";
import type { SanityImage } from "@/lib/sanity/types";
import { getCollectionByHandle } from "@/lib/shopify/collections";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";
// Built-in photographs: each one shows until the owners upload theirs in the
// Studio (Page d'accueil).
import companiesImage from "@/public/images/moment-sandwiches.jpg";
// The owners' own table photo from their text document (27 November 2026),
// upscaled until they send the original; a Studio upload replaces it.
import heroImage from "@/public/images/moment-table.jpg";
import coffeeImage from "@/public/images/moment-coffee-counter.jpg";
import eventsImage from "@/public/images/moment-salads-crate.jpg";
// The owners' own photos from their text document (27 November 2026),
// enlarged until they send the originals; Studio uploads replace them.
import kitchenImage from "@/public/images/moment-salads-crate.jpg";
import deliveryImage from "@/public/images/moment-delivery-boxes.jpg";

/**
 * The home, on the v2 grid since 25 November 2026 (the previous one is at
 * /v1 until every section has moved): the photo hero, the intro (the page's
 * h1), the carousel of the moments of the day, the three beats (la cuisine,
 * la livraison, la table), the three services, the delivery calendar.
 *
 * The carousel's tabs are the brief's own moments — "un lunch entre
 * collègues, un brunch qui s'étire, un café qu'on prend enfin le temps de
 * boire" — rather than occasions (events / home / office): nearly every
 * product is tagged for all three occasions, so those tabs showed the same
 * list three times. What changes with the occasion is the service, so the
 * occasions became the three cards under the carousel.
 */
/**
 * The home page keeps an absolute title rather than the "%s — Moment"
 * template: it's the one page where the brand name leads. That is also why it
 * declares metadata by hand instead of going through `localizedMetadata`,
 * which would apply the template.
 *
 * It still has to resolve its own alternates: a static `alternates` here
 * replaces the layout's rather than merging with it, which is how all three
 * home pages ended up canonicalising to the bare domain.
 */

/**
 * The tissue-paper band pinned while "Pour chaque moment" slides over it
 * (2 December 2026, a trial of the designer's, kept the same day).
 */
const PIN_TISSUE = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const { meta } = await getDictionary(locale);

  // Keywords and description come from the dictionary like every other page.
  // This block overrides the layout's, so literals here would serve all three
  // languages the English ones.
  //
  // Built through `pageMetadata` so the share card (image, url, type, site
  // name) is the same as everywhere else — an `openGraph` object here replaces
  // the layout's rather than merging, which is how the most shared page ended
  // up with no image. Only the titles are swapped back to the absolute one.
  const base = pageMetadata({
    title: meta.home.title,
    description: meta.home.description,
    keywords: meta.home.keywords,
    path: routes.home,
    locale,
  });
  return {
    ...base,
    title: { absolute: meta.home.title },
    openGraph: { ...base.openGraph, title: meta.home.title },
    twitter: { ...base.twitter, title: meta.home.title },
  };
}

/**
 * The four collections the owners asked for on the home (their text
 * document, 26 November 2026: "COLLECTIONS — Cold Pressed Juices (tous nos
 * jus), Daily Pots (salades et sweet pots), Desserts, Healthy Snacks"). Their
 * own carousel since 27 November 2026, after the two story sections: in one
 * carousel with the moments, seven tabs were too many choices for one block.
 * An empty or missing one is left out.
 */
const COLLECTION_TABS = [
  { key: "juices", handle: "cold-pressed-juice" },
  { key: "dailyPots", handle: "daily-pots" },
  { key: "desserts", handle: "desserts-sweets" },
  { key: "snacks", handle: "healthy-snacks" },
] as const;

/** The moments, in the day's order, and the Shopify collection of each. */
const MOMENTS = [
  { key: "brunch", handle: "petit-dejeuner" },
  { key: "lunch", handle: "salades" },
  { key: "pause", handle: "pause" },
] as const;

/**
 * The Studio's photograph for a slot, as a CDN URL (its crop and hotspot
 * kept), or the built-in one while the slot is empty.
 */
function photo<T>(image: SanityImage | null, fallback: T, width = 1600) {
  return image ? urlFor(image).width(width).auto("format").url() : fallback;
}

/** A text from the Studio in this language, else the dictionary's. */
function studioText(
  value: LocaleString | null,
  locale: Locale,
  fallback: string,
) {
  return pick(value ?? undefined, locale)?.trim() || fallback;
}

/**
 * The first tab, Brunch, opens first (27 November 2026): Lunch used to, as the
 * brief's core, but a visitor expects the first tab to be the open one.
 */
const DEFAULT_HANDLE = "petit-dejeuner";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  // Phone, e-mail, hours and social from the Studio ("Infos pratiques").
  const siteDetails = await getSiteDetails();
  const locale = toLocale((await params).lang);
  const [
    dict,
    collections,
    collectionTabs,
    availability,
    images,
    testimonials,
    zones,
  ] = await Promise.all([
    getDictionary(locale),
    Promise.all(
      MOMENTS.map(({ handle }) =>
        // A collection that fails to load is left out, as on the live home.
        getCollectionByHandle(locale, handle).catch(() => null),
      ),
    ),
    Promise.all(
      COLLECTION_TABS.map(({ handle }) =>
        getCollectionByHandle(locale, handle).catch(() => null),
      ),
    ),
    getDeliveryAvailability(),
    getHomePageImages(),
    getTestimonials(),
    getZoneTable(),
  ]);
  const home = dict.home;

  const momentTabs = MOMENTS.flatMap(({ key, handle }, index) => {
    const collection = collections[index];
    if (!collection) return [];
    return [
      {
        id: handle,
        label: home.moments[key],
        products: collection.products,
      },
    ];
  });
  const familyTabs = COLLECTION_TABS.flatMap(({ key, handle }, index) => {
    const collection = collectionTabs[index];
    if (!collection || collection.products.length === 0) return [];
    return [
      {
        id: handle,
        label: home.collectionTabs[key],
        products: collection.products,
      },
    ];
  });

  // The three services (30 November 2026, the third version, kept): the
  // label on its own row, three cards across the width, photo first. The
  // first version is on /v1.
  const tissue = (
    <MonogramPatternSection grid="site" rows={12} bands={false} boxed />
  );

  const offerTrio = (
    <OfferTrio
      title={home.offer.title}
      cards={[
        {
          ...home.offer.events,
          href: routes.events,
          image: photo(images.events, eventsImage),
        },
        {
          ...home.offer.companies,
          // Companies come for the catering (30 November 2026): the card
          // leads to Événements, not to the pro account sign-up.
          href: routes.events,
          image: photo(images.companies, companiesImage),
        },
        {
          ...home.offer.coffee,
          href: routes.coffee,
          image: photo(images.coffee, coffeeImage),
        },
      ]}
    />
  );

  return (
    <>
      {/* Defines the organisation, website and business nodes the rest of the
          site's structured data refers back to by @id. */}
      <JsonLd data={siteGraph(siteDetails, dict.meta.home.description)} />

      <div className="v2">
        {/* The Flip reveal since 1 December 2026 (the designer, from
            /v2/hero-flip): the calendar fills with five moments, the centre
            one grows to the full hero, the words rise — on the first visit
            of the session; afterwards the hero as it ends. The Studio's
            photo and words. The previous hero (PhotoHero) is kept:
              <PhotoHero signature=… lead=… image=… tone=… frame="cream" /> */}
        <FlipHeroReveal
          once
          // The photo drifts as the hero scrolls out (2 December 2026, the
          // designer, after the trial on /v2/hero-flip).
          parallax
          main={images.hero ? heroPhotoUrl(images.hero) : heroImage}
          mainBlur={images.hero?.lqip}
          photos={[
            sweetPotsImage,
            sandwichesImage,
            coffeeCounterImage,
            saladsImage,
          ]}
          words={studioText(images.heroLead, locale, home.heroPhoto.lead)
            .split(/\s*[·•|]\s*/)
            .map((word) => word.trim())
            .filter(Boolean)}
          signature={images.heroHeadline?.trim() || home.heroPhoto.headline}
        />
        {/* The live home's intro, on the grid. Its headline is the page's h1:
            it names the trade and the city, the hero's slogan does not. */}
        <IntroCells
          copy={{
            headline: home.heroPhoto.intro,
            body: home.heroPhoto.introBody,
          }}
          headingAs="h1"
        />
        {/* Joined: it continues the intro, no rule between them. Its empty
            row inside the rule (it used to follow it as a GridSpacer), so
            the rule does not run under the cards. */}
        <ProductCarouselCells
          joined
          trailingRow
          tabs={momentTabs}
          defaultTabId={
            momentTabs.some((tab) => tab.id === DEFAULT_HANDLE)
              ? DEFAULT_HANDLE
              : momentTabs[0]?.id
          }
          shopLink={{ href: routes.shop, label: home.moments.shop }}
          shopLinkStyle="button"
          soldOutLabel={dict.product.soldOut}
          prevLabel={home.calendar.prev}
          nextLabel={home.calendar.next}
          // The ordering rules under the products (30 November 2026): the
          // notice, the pieces, the minimums and fees, from Shopify.
          footnote={
            <OrderRulesNote
              locale={locale}
              dict={dict}
              zones={zones}
              noticeDays={availability.leadTimeDays}
            />
          }
        />
        {/* Rond Carré's tissue paper as a band between the products and the
            services (1 December 2026, a trial): the ( m ) pattern on the
            site's grid, four site rows high, ending at the frame. */}
        {/* The three services right after the products (30 November 2026,
            moved up from near the foot): companies and events are a large
            part of the business, as the owners' brief says.
            A trial (2 December 2026, the designer): the tissue paper pinned
            under the navbar while "Pour chaque moment" slides up over it.
            Set PIN_TISSUE to false for the band scrolling with the page. */}
        {PIN_TISSUE ? (
          <PinnedUnder pinned={tissue}>{offerTrio}</PinnedUnder>
        ) : (
          <>
            {tissue}
            {offerTrio}
          </>
        )}
        {/* A pause (30 November 2026): the owners' sentence on their
            parentheses, pinned under the navbar while La cuisine slides up
            over it — commented out on 1 December 2026 (the designer); La
            cuisine stays. To bring it back, wrap La cuisine again:
              <PinnedStatement text={dict.about.statement.headline}>
                …La cuisine…
              </PinnedStatement> */}
        {/* Two beats since La table left (27 November 2026). */}
        <StoryCells
          label={home.kitchen.label}
          title={home.kitchen.title}
          body={home.kitchen.body}
          src={photo(images.kitchen, kitchenImage)}
          // Where to read more (30 November 2026): the atelier and its
          // ways are the story the About page tells.
          link={{ href: routes.about, label: home.kitchen.link }}
        />
        <StoryCells
          theme="sky"
          imageSide="left"
          label={home.delivery.label}
          title={home.delivery.title}
          body={home.delivery.body}
          src={photo(images.delivery, deliveryImage)}
          // Zones, fees, slots and collection, with the live figures.
          link={{ href: routes.faq, label: home.delivery.link }}
        />
        {/* The owners' four collections, a second way into the shop halfway
            down the page. */}
        {familyTabs.length > 0 && (
          <ProductCarouselCells
            title={home.collections.label}
            heading={home.collections.heading}
            lead={home.collections.lead}
            trailingRow
            tabs={familyTabs}
            defaultTabId={familyTabs[0].id}
            shopLink={{ href: routes.shop, label: home.moments.shop }}
            shopLinkStyle="button"
            soldOutLabel={dict.product.soldOut}
            prevLabel={home.calendar.prev}
            nextLabel={home.calendar.next}
          />
        )}
        {/* "La table" left on 27 November 2026 (the owners' text document:
            "à supprimer"). Its Studio photo slot is hidden, not deleted. */}
        {/* Reviews from the Studio — nothing until one is published. A first
            version, to be redesigned. */}
        <TestimonialCells
          // Sample reviews only on the test address and only while no real
          // one is published — never on the real domain (see
          // lib/testimonial-samples.ts). Resolved to this page's language
          // here, so the client gets one string per quote, not three.
          items={(testimonials.length > 0 || siteIsIndexable
            ? testimonials
            : SAMPLE_TESTIMONIALS
          ).flatMap((testimonial) => {
            const quote = pick(testimonial.quote, locale)?.trim();
            return quote
              ? [
                  {
                    id: testimonial._id,
                    quote,
                    name: testimonial.name,
                    company: testimonial.company,
                  },
                ]
              : [];
          })}
          label={home.testimonials.label}
          title={home.testimonials.title}
          lead={home.testimonials.lead}
          prevLabel={home.calendar.prev}
          nextLabel={home.calendar.next}
        />
        {/* Why Moment (29 November 2026, a first version): their values and
            delivery in their own words, from the About page. */}
        <WhyUsCells
          label={home.whyMoment.label}
          headline={home.whyMoment.headline}
          reasons={[
            dict.about.principles.items[1],
            dict.about.principles.items[0],
            dict.about.principles.items[2],
            dict.about.values.cards[0],
          ]}
        />
        {/* The delivery calendar, every day a cell. */}
        <CalendarCells availability={availability} />
        {/* The sky newsletter band, off the home on 1 December 2026: the
            footer (FooterOpen) now carries the sign-up on every page, and
            the two stood one above the other. Kept to bring back:
        <NewsletterCells copy={home.newsletter} /> */}
      </div>
      <Footer />
    </>
  );
}
