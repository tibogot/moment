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
import { heroPhotoUrl } from "@/lib/sanity/image";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";
import { siteIsIndexable } from "@/lib/site";

/**
 * Template cards, to draw the section while the Studio has no Réalisation
 * (1 December 2026, the designer: the invented events with stock photos were
 * taken for real ones). Each says what goes where — a sky block for the
 * photo, "Titre de la réalisation", "Commune · mois année" — so nobody reads
 * them as events, and Moment sees what to fill in. Never on the real domain
 * (siteIsIndexable), and gone with the first real Réalisation.
 */
function templateCards(t: {
  title: string;
  line: string;
  text: string;
  photo: string;
}): RealisationCard[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: `template-${i}`,
    occasion: "reception",
    guests: 0,
    place: "",
    date: "2026-01-01",
    note: t.text,
    template: { title: t.title, line: t.line, photo: t.photo },
  }));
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
          image={
            images.first
              ? heroPhotoUrl(images.first)
              : "/images/anita-austvika.jpg"
          }
          blurDataURL={images.first?.lqip}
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
              : siteIsIndexable
                ? []
                : templateCards(intro.realisationTemplate)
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
