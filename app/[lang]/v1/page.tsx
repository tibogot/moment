import type { Metadata } from "next";
import { CalendarSection } from "@/components/CalendarSection";
import { CollectionsSection } from "@/components/CollectionsSection";
import { Footer } from "@/components/Footer";
import { FullBleedImageSection } from "@/components/FullBleedImageSection";
import { Hero } from "@/components/Hero";
import { IntroSection } from "@/components/IntroSection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { PanelPairFlipSmoothSection } from "@/components/PanelPairFlipSmoothSection";
import { SelectionCollectionsSection } from "@/components/SelectionCollectionsSection";
import { ServicesSection } from "@/components/ServicesSection";
import { SplitStatementSection } from "@/components/SplitStatementSection";
import { StickyTitleSection } from "@/components/StickyTitleSection";
import { WhyUsSection } from "@/components/WhyUsSection";
import { FooterGrid } from "@/components/v2/FooterGrid";
import { ImageGridHero } from "@/components/v2/ImageGridHero";
import { LogoGridHero } from "@/components/v2/LogoGridHero";
import { MonogramGridHero } from "@/components/v2/MonogramGridHero";
import { MonogramPatternSection } from "@/components/v2/MonogramPatternSection";
import { OfferCards } from "@/components/v2/OfferCards";
import { routes } from "@/lib/routes";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import companiesImage from "@/public/images/anita-austvika.jpg";
import coffeeImage from "@/public/images/moment-coffee-counter.jpg";
import eventsImage from "@/public/images/onur-kaya.jpg";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getHomePageImages } from "@/lib/sanity/queries";
import {
  getCollectionByHandle,
  getCollections,
  SELECTION_COLLECTION_HANDLES,
  SELECTION_COLLECTION_HANDLE_SET,
} from "@/lib/shopify/collections";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";

/**
 * The previous home (v1), kept on 25 November 2026 when the v2 home replaced
 * it, so the sections not yet moved to v2 can still be seen and taken from
 * (panels, statement, collections, services, why us, full-bleed image,
 * newsletter). Not linked, not indexed, no structured data of its own. The
 * navbar is transparent over its hero (its path is in Navbar).
 *
 * Since 30 November 2026 it also holds what was left of the /v2 test bench,
 * after the old footer: the photo hero on the grid without its text, the two
 * logo heroes, the monogram hero, Rond Carré's tissue-paper print and the
 * grid footer of that time. (Its calendar and its "Un traiteur bruxellois"
 * intro with the two panels were dropped: the home has their final versions.)
 * And the first version of the home's "Pour chaque moment" (OfferCards: the
 * title on the left, three photographs edge to edge), replaced on the home
 * by OfferTrio on 30 November 2026.
 */
export const metadata: Metadata = {
  title: "v1 — accueil",
  robots: { index: false, follow: false },
};

/** The Studio's photograph for a slot, else the built-in one (as on the home). */
function photo<T>(image: SanityImage | null, fallback: T) {
  return image ? urlFor(image).width(1600).auto("format").url() : fallback;
}

export default async function HomeV1({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = toLocale(lang);
  const [collections, selectionCollections, availability, dict, images] =
    await Promise.all([
      getCollections(locale),
      Promise.all(
        SELECTION_COLLECTION_HANDLES.map((handle) =>
          // A sélection that fails to load is left out rather than taking
          // the home page down with it.
          getCollectionByHandle(locale, handle).catch(() => null),
        ),
      ).then((items) => items.filter((item) => item !== null)),
      getDeliveryAvailability(),
      getDictionary(locale),
      getHomePageImages(),
    ]);
  const home = dict.home;

  // Shopify seeds every store with a "frontpage" collection; skip it and the
  // occasion sélections (those have their own section) and show the first
  // three real product collections.
  const featured = collections
    .filter(
      (collection) =>
        collection.handle !== "frontpage" &&
        !SELECTION_COLLECTION_HANDLE_SET.has(collection.handle),
    )
    .slice(0, 3);

  return (
    <>
      <Hero copy={home.hero} image={images.hero} />
      {/* The page's h1 lives here rather than in the hero — see IntroSection. */}
      <IntroSection
        copy={home.intro}
        aboutLabel={dict.common.aboutUs}
        headingAs="h1"
      />

      {/* The two rooms of the business, side by side on identical 3 x 3 grids:
          a solid 3D flip, one reversible timeline, shared perspective. */}
      <PanelPairFlipSmoothSection
        copy={home.panels}
        images={{ events: images.events, coffee: images.coffee }}
      />

      <SplitStatementSection
        copy={home.statement}
        headlineSize="md"
        className="pb-[6svh]"
      />

      <CollectionsSection
        collections={featured}
        heading={home.collections.label}
        viewAllLabel={dict.common.seeEverything}
      />

      <SelectionCollectionsSection
        collections={selectionCollections}
        tabs={[
          {
            handle: "pour-les-evenements",
            label: home.selections.events,
          },
          {
            handle: "pour-la-maison",
            label: home.selections.home,
          },
          {
            handle: "pour-le-bureau",
            label: home.selections.office,
          },
        ]}
        viewAllLabel={dict.common.seeEverything}
        soldOutLabel={dict.product.soldOut}
        prevLabel={home.calendar.prev}
        nextLabel={home.calendar.next}
      />

      <StickyTitleSection
        label={home.kitchen.label}
        title={home.kitchen.title}
        body={home.kitchen.body}
        src="/images/dan-smedley.jpg"
      />

      <StickyTitleSection
        theme="sky"
        imagePosition="left"
        label={home.delivery.label}
        title={home.delivery.title}
        body={home.delivery.body}
        src="/images/william-king.jpg"
      />

      {/* Same cream sticky layout as kitchen — third beat after delivery. */}
      <StickyTitleSection
        label={home.hosting.label}
        title={home.hosting.title}
        body={home.hosting.body}
        src="/images/nicole-herrero.jpg"
      />

      <ServicesSection />

      {/* The reasons, once the visitor knows what we actually do. */}
      <WhyUsSection copy={home.whyUs} ctaLabel={dict.common.talkToUs} />

      {/* Full-height breath between the reasons and the calendar.
          Spines stay in the DOM but paint transparent — flip back to
          bg-cream/60 if the continuous grid should read across again. */}
      <FullBleedImageSection
        src="/images/svitlana.jpg"
        lineClassName="bg-transparent"
      />

      <CalendarSection availability={availability} />
      <NewsletterSection copy={home.newsletter} />
      <Footer />

      {/* What remained of /v2 (30 November 2026). The `.v2` wrapper defines
          the v2 grid (--v2-cols, --v2-row… in globals.css). */}
      <div className="v2">
        <ImageGridHero
          copy={dict.home.hero}
          image={images.hero}
          withText={false}
        />
        {/* The logo section kept on 22 November 2026: 24 columns, exactly
            100svh, whole odd rows (cells stretched a little to fill the
            screen), the logo small on 4 cells of the middle row. */}
        <LogoGridHero subdivide={3} stretch logoCells={4} logoFill={0.75} />
        {/* To compare: 16 columns (12 on tablet), same rules, the logo on 4
            cells, a little smaller. */}
        <LogoGridHero subdivide={2} stretch logoCells={4} logoFill={0.65} />
        {/* The large monogram in the grid: "m" in the centre cell, each
            parenthesis in the cell beside it. */}
        <MonogramGridHero />
        {/* Rond Carré's tissue-paper print, reproduced. */}
        <MonogramPatternSection />
        {/* The same on the site's 16 / 12 / 4 grid (30 November 2026): 3 small
            cells a site cell, each ( m ) one site cell. */}
        <MonogramPatternSection grid="site" />
        {/* The home's first "Pour chaque moment" (until 30 November 2026). */}
        <OfferCards
          title={dict.home.offer.title}
          cards={[
            {
              ...dict.home.offer.events,
              href: routes.events,
              image: photo(images.events, eventsImage),
            },
            {
              ...dict.home.offer.companies,
              href: routes.proAccount,
              image: photo(images.companies, companiesImage),
            },
            {
              ...dict.home.offer.coffee,
              href: routes.coffee,
              image: photo(images.coffee, coffeeImage),
            },
          ]}
        />
        <FooterGrid />
      </div>
    </>
  );
}
