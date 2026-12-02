import { AboutTeam } from "@/components/AboutTeam";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
// ColumnsCells — « Nos valeurs » in columns, off the page since 2 December
// 2026; the accordion section is the values now.
import {
  // CtaCells — the blue closing band, off the page since 2 December 2026.
  // FactsCells — « En bref », off the page since 2 December 2026.
  ValuesCells,
} from "@/components/v2/AboutCells";
import { AccordionPhotoCells } from "@/components/v2/AccordionPhotoCells";
import { StatementCells } from "@/components/v2/StatementCells";
// Moment's own photos everywhere (2 December 2026, the designer: no stock
// photo left), to be reviewed one by one; a Studio photo replaces each.
import valuesImage from "@/public/images/moment-salads-crate.jpg";
import { IntroCells } from "@/components/v2/IntroCells";
import { PhotoGridSection } from "@/components/v2/PhotoGridSection";
import { StoryCells } from "@/components/v2/StoryCells";
import { toLocale, withLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { type SiteDetails } from "@/lib/site";
import { getSiteDetails } from "@/lib/site-details";
import { getAboutPageImages } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";

/** The Studio's photo for a slot ("Page À propos"), or the built-in one. */
function photo(image: SanityImage | null, fallback: string, width = 1600) {
  return image ? urlFor(image).width(width).auto("format").url() : fallback;
}
import { breadcrumbSchema, cateringBusinessSchema, graph } from "@/lib/schema";
import { absoluteUrl, fullTitle, localizedMetadata } from "@/lib/seo";

export const generateMetadata = localizedMetadata("about", {
  path: routes.about,
});

/**
 * Search engines read the company facts from here rather than inferring them
 * from the copy — keep it in step with the "At a glance" table, which states
 * the same things to human readers. The business node itself lives in
 * lib/schema.ts, shared with the home page.
 */
function aboutJsonLd(
  locale: Locale,
  dict: Dictionary,
  meta: { title: string; description: string },
  details: SiteDetails,
) {
  return graph(
    {
      "@type": "AboutPage",
      name: fullTitle(meta.title),
      description: meta.description,
      url: absoluteUrl(withLocale(routes.about, locale)),
      mainEntity: cateringBusinessSchema(details),
    },
    breadcrumbSchema(locale, [
      { name: dict.nav.home, path: routes.home },
      { name: dict.nav.about, path: routes.about },
    ]),
  );
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  // Phone, e-mail, hours and social from the Studio ("Infos pratiques").
  const [siteDetails, photos] = await Promise.all([
    getSiteDetails(),
    getAboutPageImages(),
  ]);
  const { lang } = await params;
  const locale = toLocale(lang);
  const dict = await getDictionary(locale);
  const about = dict.about;
  const jsonLd = aboutJsonLd(locale, dict, dict.meta.about, siteDetails);
  return (
    <>
      <JsonLd data={jsonLd} />

      {/* On the page's 16 / 12 / 4 grid since 28 November 2026, in the
          owners' order (their text document, 27 November): who they are, why
          Moment, the parentheses, the story, their values, what they do, then
          the practical answers. Each part reuses the home's and the other
          pages' v2 sections; the three of its own are in v2/AboutCells. */}
      <div className="v2">
        {/* No opening title (1 December 2026, the designer): the page starts
            with "Pourquoi ( moment ) ?", its headline the page's h1, a band's
            space above it for the navbar — less a rule, so the section's top
            rule lands on the navbar's own instead of doubling it. */}
        <div
          style={{ paddingTop: "calc(var(--grid-band) - var(--grid-line))" }}
        >
          <IntroCells copy={about.intro} headingAs="h1" />
        </div>

        {/* Full width, on whole cells: 6 rows on a desktop, a 3/4 portrait
            of 4 by 4 on a phone. */}
        <PhotoGridSection
          rowsClassName="[--rows:4] md:[--rows:6] lg:[--rows:7]"
          // The statement under it opens with its own space.
          bottomBand={false}
          photos={[
            {
              src: photo(photos.wide, "/images/moment-table.jpg", 2400),
              alt: "",
              // Full width, and on screen as the page opens.
              sizes: "100vw",
              priority: true,
              className:
                "col-[2/span_4] row-[1/span_4] md:col-[2/span_12] md:row-[1/span_6] lg:col-[2/span_16] lg:row-[1/span_7]",
            },
          ]}
        />

        {/* Moment's sentence on their parentheses, between parentheses (2
            December 2026, the designer, from /v2/statement): set large on
            its own it read as a slogan from nowhere. */}
        <StatementCells text={about.statement.headline} variant="parens" />

        {/* The owners' order (27 November 2026): why Moment, the
            parentheses, "c'est de cette idée qu'est né ( moment )", then
            their values. */}
        <StoryCells
          label={about.story.label}
          title={about.story.title}
          body={about.story.body}
          src={photo(photos.story, "/images/moment-delivery-boxes.jpg")}
        />

        {/* « Nos valeurs » in columns, commented out on 2 December 2026
            (the designer): the accordion under it says the same values, in
            the owners' own words, and is now the values section.
        <ColumnsCells
          label={about.principles.label}
          items={about.principles.items}
        />
        */}
        <AccordionPhotoCells
          label={about.principles.label}
          // Moment's own words (2 December 2026, the designer): the old
          // section's headline and sentence were placeholders. The same
          // headline as the home's « Pourquoi nous »; no sentence.
          headline={dict.home.whyMoment.headline}
          cta={{ label: about.accordion.cta, href: routes.shop }}
          items={about.principles.items}
          image={photo(photos.principles, "/images/moment-sandwiches.jpg")}
        />

        {/* What Moment does, in the owners' own sentences: the sticky left
            and the sky cards of the old page, on the grid (30 November
            2026). */}
        <ValuesCells
          label={about.values.label}
          // Shorter (2 December 2026, the designer), the owners' sentence
          // kept in the dictionaries (about.values.lead). The paragraph beside
          // the photo commented out the same day:
          // aside={about.values.aside}
          lead={about.values.leadShort}
          items={about.values.cards}
          image={photos.values ? photo(photos.values, "") : valuesImage}
          // From /v2/values?c=1 (2 December 2026, the designer): the cards
          // in two staggered columns, numbered, each a link to its page;
          // the first paragraph a size up, the photo right under it.
          staggered
          tidyLeft
          // Livraison, Événements, Comptoir café, Collaborations.
          hrefs={[
            routes.faq,
            routes.events,
            routes.coffee,
            routes.collaborations,
          ]}
        />

        {/* The two staggered photos, commented out on 2 December 2026 (the
            designer); back when Moment's own photos suit them.
        {/* Two photographs staggered, each as many rows as columns so both
            are 3/4 portraits. Cells, columns · rows:
              mobile 4 × 7     1–4 · 1–4      2–4 · 5–7
              tablet 12 × 9    1–6 · 1–6      8–11 · 5–8
              desktop 16 × 10  1–6 · 1–6      11–14 · 6–9 * /}
        <PhotoGridSection
          rowsClassName="[--rows:7] md:[--rows:9] lg:[--rows:10]"
          photos={[
            {
              src: photo(photos.pairFirst, "/images/moment-sweet-pots.jpg"),
              alt: "",
              className:
                "col-[2/span_4] row-[1/span_4] md:col-[2/span_6] md:row-[1/span_6] lg:col-[2/span_6] lg:row-[1/span_6]",
            },
            {
              src: photo(photos.pairSecond, "/images/moment-coffee-counter.jpg"),
              alt: "",
              className:
                "col-[3/span_3] row-[5/span_3] md:col-[9/span_4] md:row-[5/span_4] lg:col-[12/span_4] lg:row-[6/span_4]",
            },
          ]}
        />
        */}

        {/* The full-width photo before the closing band, commented out on 2
            December 2026 (the designer).
        <PhotoGridSection
          rowsClassName="[--rows:4] md:[--rows:6] lg:[--rows:7]"
          photos={[
            {
              src: photo(photos.closing, "/images/moment-table.jpg", 2400),
              alt: "",
              sizes: "100vw",
              className:
                "col-[2/span_4] row-[1/span_4] md:col-[2/span_12] md:row-[1/span_6] lg:col-[2/span_16] lg:row-[1/span_7]",
            },
          ]}
        />
        */}

        {/* Empty until the owners send names and portraits. */}
        <AboutTeam copy={about.team} />
        {/* « En bref » commented out on 2 December 2026 (the designer).
        <FactsCells copy={about.facts} /> */}
        {/* The blue closing band, commented out on 2 December 2026 (the
            designer): the footer under it opens with the same question.
        <CtaCells copy={about.cta} /> */}
      </div>
      <Footer />
    </>
  );
}
