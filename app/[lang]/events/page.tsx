import { ContactForm } from "@/components/ContactForm";
// Kept for the "Nos récits" row, commented out below.
// import {
//   EventArticlesCells,
//   isEventArticle,
// } from "@/components/v2/EventArticlesCells";
import { Footer } from "@/components/Footer";
import { IntroCells } from "@/components/v2/IntroCells";
import { NoteLinkCells } from "@/components/v2/NoteLinkCells";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { WhyUsCells } from "@/components/v2/WhyUsCells";
import {
  cardFromPastEvent,
  RealisationsCells,
  type RealisationCard,
} from "@/components/v2/RealisationsCells";
import { resolvePastEvent } from "@/lib/events";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
// import { getArticlesOrSamples } from "@/lib/news-samples";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getEventsPageImages, getPastEvents } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";
import receptionImage from "@/public/images/anita-austvika.jpg";
import launchImage from "@/public/images/kateryna-hliznitsova.jpg";
import seminarImage from "@/public/images/maximilian-brol-2WgI7YN7C5A-unsplash.jpg";
import dinnerImage from "@/public/images/svitlana.jpg";
import partyImage from "@/public/images/nicole-herrero.jpg";
import lunchImage from "@/public/images/william-king.jpg";

/**
 * Sample Réalisations, to draw the section while the Studio has none (1
 * December 2026, the designer). Shown ONLY while the Studio has no event, and
 * only while this is true: the first real Réalisation replaces them all.
 * Invented (stock photos, no client named): set to false before launch —
 * docs/open-items.md.
 */
const SAMPLE_REALISATIONS = true;

const SAMPLES: RealisationCard[] = [
  {
    id: "s1",
    occasion: "launch",
    guests: 80,
    place: "Ixelles",
    date: "2026-09-18",
    image: launchImage,
  },
  {
    id: "s2",
    occasion: "seminar",
    guests: 45,
    place: "Bruxelles",
    date: "2026-06-12",
    image: seminarImage,
  },
  {
    id: "s3",
    occasion: "reception",
    guests: 120,
    place: "Saint-Gilles",
    date: "2026-05-22",
    image: receptionImage,
  },
  {
    id: "s4",
    occasion: "businessLunch",
    guests: 30,
    place: "Etterbeek",
    date: "2026-04-09",
    image: lunchImage,
  },
  {
    id: "s5",
    occasion: "privateDinner",
    guests: 16,
    place: "Uccle",
    date: "2026-03-14",
    image: dinnerImage,
  },
  {
    id: "s6",
    occasion: "celebration",
    guests: 60,
    place: "Forest",
    date: "2026-02-28",
    image: partyImage,
  },
];

/** The Studio's photo for a slot, or the built-in one while it is empty. */
function photo(image: SanityImage | null, fallback: string, width = 1600) {
  return image ? urlFor(image).width(width).auto("format").url() : fallback;
}

export const generateMetadata = localizedMetadata("events", {
  path: routes.events,
});

/**
 * Événements (1 December 2026, on the coffee page's structure, so the two
 * read as a pair):
 *
 *   hero          the Studio's first photo full screen, a title and a line
 *                 at its foot; the title is the page's h1
 *   text          the owners' own paragraph (their PDF), as the home's intro
 *   table         what a table is made of, the owners' four words
 *   réalisations  the events already catered, from the Studio, as the
 *                 Actualités cards — sample cards while there are none
 *   band          where they go (all of Belgium) and the coffee counter
 *   form          the quote form the owners asked for, in the contact
 *                 page's layout, with its notice
 */
export default async function EventsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, images, availability, pastEvents] = await Promise.all([
    getDictionary(locale),
    getEventsPageImages(),
    getDeliveryAvailability(),
    getPastEvents(),
  ]);
  const intro = dict.pageIntro.events;

  return (
    <>
      <div className="v2">
        <PhotoHero
          signature=""
          lead=""
          // The owners' own tables, from Studio → Page Événements.
          image={photo(images.first, "/images/anita-austvika.jpg", 2400)}
          tone="dark"
          // White lines with the transparent bar's white words (Navbar's
          // TRANSPARENT_NAV_TRIAL_PATHS), as the coffee page, 1 December 2026.
          frame="cream"
          caption={{ title: intro.heroTitle, text: intro.heroText }}
        />
        <IntroCells
          copy={{
            headline: intro.introTitle,
            body: [intro.lead, intro.introSecond],
          }}
        />
        {/* What a table is made of (1 December 2026): the four things the
            owners' text names — savoury, sweet, delivery and set-up,
            decoration and flowers — as the home's "Pourquoi nous". */}
        <WhyUsCells
          label={intro.tableLabel}
          headline={intro.tableHeadline}
          reasons={intro.tableItems}
        />
        <RealisationsCells
          locale={locale}
          cards={
            pastEvents.length > 0
              ? pastEvents.map((event) =>
                  cardFromPastEvent(resolvePastEvent(event, locale)),
                )
              : SAMPLE_REALISATIONS
                ? SAMPLES.map((card, index) => ({
                    ...card,
                    note: intro.sampleNotes[index],
                  }))
                : []
          }
          occasions={dict.eventOccasions}
          label={intro.realisationsLabel}
          heading={intro.realisationsHeading}
          readLabel={intro.realisationsRead}
        />
        {/* "Nos récits", the Actualités articles about events, removed the
            same day (1 December 2026, the designer: two sections of events
            read as one too many). An article stays one click away from its
            Réalisation ("Lire l'article"). To bring the row back:
              const articles = await getArticlesOrSamples(locale);
              <EventArticlesCells
                locale={locale}
                articles={articles.filter(isEventArticle)}
                label={intro.articlesLabel}
                allLabel={intro.articlesAll}
              /> */}
        <NoteLinkCells
          note={{ label: intro.areaLabel, text: intro.areaText }}
          link={{
            text: intro.coffeeText,
            label: intro.coffeeLink,
            href: routes.coffee,
          }}
        />
      </div>

      {/* The quote form the owners asked for (27 November 2026): private or
          professional, date, headcount, budget per person. In the contact
          page's layout since 1 December 2026. */}
      <ContactForm
        variant="event"
        joined
        stacked
        leadTimeDays={availability.leadTimeDays}
      />

      <Footer />
    </>
  );
}
