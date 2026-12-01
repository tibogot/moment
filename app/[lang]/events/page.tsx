import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { IntroCells } from "@/components/v2/IntroCells";
import { NoteLinkCells } from "@/components/v2/NoteLinkCells";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { RealisationsCells } from "@/components/v2/RealisationsCells";
import { resolvePastEvent } from "@/lib/events";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getEventsPageImages, getPastEvents } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";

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
 *   réalisations  the events already catered, from the Studio — nothing
 *                 while there are none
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
          caption={{ title: intro.heroTitle, text: intro.heroText }}
        />
        <IntroCells
          copy={{
            headline: intro.introTitle,
            body: [intro.lead, intro.introSecond],
          }}
        />
        <RealisationsCells
          locale={locale}
          events={pastEvents.map((event) => resolvePastEvent(event, locale))}
          copy={dict.events}
          occasions={dict.eventOccasions}
          label={intro.realisationsLabel}
          heading={intro.realisationsHeading}
        />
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
