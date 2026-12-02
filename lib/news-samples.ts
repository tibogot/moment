import type { BlockContent } from "@/sanity.types";
import type { Locale } from "@/lib/i18n/config";
import { siteIsIndexable } from "@/lib/site";
import {
  getNewsArticleBySlug,
  getNewsArticleSlugs,
  getNewsArticles,
} from "@/lib/sanity/queries";
import type { NewsArticle, NewsArticleListItem } from "@/lib/sanity/types";

/**
 * Sample articles for designing the news pages before Moment publishes real
 * ones (28 November 2026): an event, a team lunch, the coffee counter — the
 * kind of story the owners are likely to tell, with the number of guests and
 * a photograph. NOT real events.
 *
 * Same rule as the sample reviews (lib/testimonial-samples.ts): shown only
 * when this language has no published article AND the deployment is not
 * indexable (the test address, localhost). On the real domain they can never
 * appear, and they live in code, not in the Studio, so nothing is left behind
 * for anyone to delete. The sitemap never lists them.
 */

/** A sample's photograph: a bundled file, not a Sanity asset. */
export type SampleImage = { sampleImageSrc?: string };
export type ArticleListItem = NewsArticleListItem & SampleImage;
export type Article = NewsArticle & SampleImage;

let key = 0;
const text = (paragraphs: (string | [style: "h2", text: string])[]) =>
  paragraphs.map((paragraph) => {
    const [style, value] =
      typeof paragraph === "string"
        ? (["normal", paragraph] as const)
        : paragraph;
    key += 1;
    return {
      _type: "block" as const,
      _key: `s${key}`,
      style,
      markDefs: [],
      children: [
        { _type: "span" as const, _key: `s${key}c`, text: value, marks: [] },
      ],
    };
  }) satisfies BlockContent;

type Sample = {
  id: string;
  date: string;
  image: string;
  copy: Record<
    Locale,
    {
      slug: string;
      category: string;
      title: string;
      excerpt: string;
      body: (string | [style: "h2", text: string])[];
    }
  >;
};

const SAMPLES: Sample[] = [
  {
    id: "brunch",
    date: "2026-11-20T09:00:00Z",
    image: "/images/moment-salads-crate.jpg",
    copy: {
      fr: {
        slug: "un-brunch-pour-120-invites",
        category: "Événements",
        title: "Un brunch pour 120 invités",
        excerpt:
          "Un dimanche de novembre, une table longue de vingt mètres et 120 couverts : retour sur un brunch d'anniversaire servi du matin jusqu'au milieu d'après-midi.",
        body: [
          "Le rendez-vous était fixé à dix heures. À neuf, la table était dressée : pains de nos boulangeries partenaires, sweet pots, salades de saison, et un comptoir de jus pressés à froid le matin même dans notre atelier à Forest.",
          ["h2", "120 couverts, un seul service"],
          "Plutôt qu'un buffet qui se vide, nous avons proposé un service en trois temps, réassorti tout au long de la journée. Les invités pouvaient s'asseoir quand ils le voulaient : il y avait toujours quelque chose de frais sur la table.",
          "Pour un événement privé comme pour un événement d'entreprise, nous construisons la carte avec vous, selon le nombre d'invités, le lieu et le rythme de la journée.",
        ],
      },
      nl: {
        slug: "een-brunch-voor-120-gasten",
        category: "Evenementen",
        title: "Een brunch voor 120 gasten",
        excerpt:
          "Een zondag in november, een tafel van twintig meter lang en 120 couverts: een verjaardagsbrunch, geserveerd van de ochtend tot halverwege de middag.",
        body: [
          "Om tien uur werden de gasten verwacht. Om negen uur stond de tafel klaar: brood van onze partnerbakkerijen, sweet pots, seizoenssalades en een bar met koudgeperste sappen, dezelfde ochtend geperst in ons atelier in Vorst.",
          ["h2", "120 couverts, één service"],
          "In plaats van een buffet dat leegraakt, kozen we voor een service in drie delen, de hele dag door aangevuld. Gasten konden aanschuiven wanneer ze wilden: er stond altijd iets vers op tafel.",
          "Voor een privé- of bedrijfsevenement stellen we de kaart samen met u op, volgens het aantal gasten, de locatie en het ritme van de dag.",
        ],
      },
      en: {
        slug: "a-brunch-for-120-guests",
        category: "Events",
        title: "A brunch for 120 guests",
        excerpt:
          "A Sunday in November, a table twenty metres long and 120 guests: a birthday brunch served from morning to mid-afternoon.",
        body: [
          "Guests were due at ten. By nine the table was set: bread from our partner bakeries, sweet pots, seasonal salads and a bar of juices cold-pressed that morning in our Forest kitchen.",
          ["h2", "120 guests, one service"],
          "Rather than a buffet that empties, we served in three rounds, restocked all day. Guests could sit down whenever they liked: there was always something fresh on the table.",
          "For a private or a company event, we build the menu with you, around the number of guests, the venue and the pace of the day.",
        ],
      },
    },
  },
  {
    id: "lunch",
    date: "2026-11-12T09:00:00Z",
    image: "/images/moment-delivery-boxes.jpg",
    copy: {
      fr: {
        slug: "le-lunch-du-jeudi-pour-40",
        category: "Entreprises",
        title: "Le lunch du jeudi, pour 40",
        excerpt:
          "Chaque jeudi, une équipe de quarante personnes déjeune ensemble au bureau. Nous livrons à 12 h 30 : salades, bagels et douceurs, préparés le matin même.",
        body: [
          "L'idée est venue de leur office manager : un moment par semaine où toute l'équipe se retrouve autour d'une même table, sans que personne n'ait à s'occuper de rien.",
          ["h2", "Livré à l'heure, prêt à servir"],
          "La commande est passée le mardi sur le site, avec le créneau de livraison. Le jeudi, tout arrive emballé, étiqueté, avec les options végétariennes et sans gluten bien identifiées.",
          "Une formule qui se répète sans se ressembler : la carte change au fil des saisons.",
        ],
      },
      nl: {
        slug: "de-donderdaglunch-voor-40",
        category: "Bedrijven",
        title: "De donderdaglunch, voor 40",
        excerpt:
          "Elke donderdag luncht een team van veertig mensen samen op kantoor. Wij leveren om 12.30 uur: salades, bagels en zoetigheden, dezelfde ochtend bereid.",
        body: [
          "Het idee kwam van hun office manager: één moment per week waarop het hele team samen aan tafel zit, zonder dat iemand iets hoeft te regelen.",
          ["h2", "Op tijd geleverd, klaar om te serveren"],
          "De bestelling wordt dinsdag op de site geplaatst, met het leveringsmoment. Donderdag komt alles verpakt en gelabeld aan, met de vegetarische en glutenvrije opties duidelijk aangeduid.",
          "Een formule die terugkomt zonder te herhalen: de kaart volgt de seizoenen.",
        ],
      },
      en: {
        slug: "the-thursday-lunch-for-40",
        category: "Companies",
        title: "The Thursday lunch, for 40",
        excerpt:
          "Every Thursday a team of forty has lunch together at the office. We deliver at 12:30: salads, bagels and sweets, made that morning.",
        body: [
          "The idea came from their office manager: one moment a week when the whole team sits at the same table, with nobody having to organise anything.",
          ["h2", "On time, ready to serve"],
          "The order goes in on Tuesday on the site, with the delivery window. On Thursday everything arrives packed and labelled, with the vegetarian and gluten-free options clearly marked.",
          "A routine that never repeats itself: the menu follows the seasons.",
        ],
      },
    },
  },
  {
    id: "coffee",
    date: "2026-10-28T09:00:00Z",
    image: "/images/moment-coffee-counter.jpg",
    copy: {
      fr: {
        slug: "le-comptoir-cafe-pour-un-lancement",
        category: "Comptoir café",
        title: "Le comptoir café pour un lancement",
        excerpt:
          "Pour le lancement d'une collection, 200 invités en une soirée : notre barista, la machine, les cafés et le matcha de cérémonie, sur place.",
        body: [
          "Un lancement se joue souvent sur l'accueil. Le comptoir était installé à l'entrée, pour que chaque invité reparte vers l'exposition avec une tasse à la main.",
          ["h2", "200 tasses en une soirée"],
          "Espresso, cappuccino, matcha latte : le tout préparé à la minute, avec quelques douceurs de l'atelier à côté. Le comptoir se réserve pour un événement privé ou professionnel, avec le nombre d'invités et les horaires.",
        ],
      },
      nl: {
        slug: "de-koffiebar-voor-een-lancering",
        category: "Koffiebar",
        title: "De koffiebar voor een lancering",
        excerpt:
          "Voor de lancering van een collectie, 200 gasten op één avond: onze barista, de machine, de koffie en ceremoniële matcha, ter plaatse.",
        body: [
          "Een lancering staat of valt vaak met het onthaal. De bar stond aan de ingang, zodat elke gast met een kopje in de hand de tentoonstelling binnenliep.",
          ["h2", "200 kopjes op één avond"],
          "Espresso, cappuccino, matcha latte: alles vers bereid, met wat zoetigheden uit het atelier ernaast. De koffiebar wordt gereserveerd voor een privé- of bedrijfsevenement, met het aantal gasten en de uren.",
        ],
      },
      en: {
        slug: "the-coffee-counter-for-a-launch",
        category: "Coffee counter",
        title: "The coffee counter for a launch",
        excerpt:
          "For a collection launch, 200 guests in one evening: our barista, the machine, the coffee and ceremonial matcha, on site.",
        body: [
          "A launch often comes down to the welcome. The counter stood at the entrance, so that every guest walked into the exhibition with a cup in hand.",
          ["h2", "200 cups in one evening"],
          "Espresso, cappuccino, matcha latte: all made to order, with a few sweets from the kitchen beside them. The counter is booked for a private or a company event, with the number of guests and the hours.",
        ],
      },
    },
  },
];

function toArticle(sample: Sample, locale: Locale): Article {
  const copy = sample.copy[locale];
  return {
    _id: `sample-${sample.id}-${locale}`,
    title: copy.title,
    slug: { _type: "slug", current: copy.slug },
    publishedAt: sample.date,
    excerpt: copy.excerpt,
    mainImage: { _type: "image", alt: "" },
    author: null,
    categories: [{ title: copy.category }],
    body: text(copy.body),
    sampleImageSrc: sample.image,
  };
}

/** Samples are allowed here: a test deployment. */
const samplesAllowed = !siteIsIndexable;

/** The articles of a language — the samples on the test site while it has none. */
export async function getArticlesOrSamples(
  locale: Locale,
): Promise<ArticleListItem[]> {
  const articles = await getNewsArticles(locale);
  if (articles.length > 0 || !samplesAllowed) return articles;
  return SAMPLES.map((sample) => toArticle(sample, locale));
}

export async function getArticleOrSample(
  locale: Locale,
  slug: string,
): Promise<Article | null> {
  const article = await getNewsArticleBySlug(locale, slug);
  if (article || !samplesAllowed) return article;
  if ((await getNewsArticles(locale)).length > 0) return null;
  const sample = SAMPLES.find((item) => item.copy[locale].slug === slug);
  return sample ? toArticle(sample, locale) : null;
}

export async function getArticleSlugsOrSamples(
  locale: Locale,
): Promise<string[]> {
  const slugs = await getNewsArticleSlugs(locale);
  if (slugs.length > 0 || !samplesAllowed) return slugs;
  return SAMPLES.map((sample) => sample.copy[locale].slug);
}
