import type { TestimonialContent } from "@/lib/sanity/queries";

/**
 * Sample reviews for designing the "Avis clients" section before Moment has
 * published real ones (26 November 2026). NOT customer words.
 *
 * Shown only when no real review is published AND the deployment is not
 * indexable (the test address, localhost) — see the home page. On the real
 * domain they can never appear, whatever anyone forgets on launch day: an
 * invented review is misleading advertising under Belgian consumer law.
 * They live in code rather than in the Studio for that reason — a sample in
 * Sanity would stay on the live site until someone deleted it.
 *
 * Six, so a carousel has something to scroll. The names are placeholders,
 * unmarked so the section can be judged as it will look; the two conditions
 * above are what keep them off the live site.
 */
export const SAMPLE_TESTIMONIALS: TestimonialContent[] = [
  {
    _id: "sample-1",
    quote: {
      fr: "Des lunchs pour toute l'équipe chaque jeudi depuis six mois : frais, beaux, toujours à l'heure. Les salades changent avec les saisons, personne ne se lasse, et nos réunions du jeudi n'ont jamais été aussi populaires.",
      nl: "Al zes maanden elke donderdag lunch voor het hele team: vers, mooi en altijd op tijd. De salades veranderen met de seizoenen, niemand raakt erop uitgekeken, en onze donderdagvergaderingen waren nog nooit zo populair.",
      en: "Lunch for the whole team every Thursday for six months now: fresh, beautiful, always on time. The salads change with the seasons, nobody tires of them, and our Thursday meetings have never been so popular.",
    },
    name: "Camille D.",
    company: "Office manager",
  },
  {
    _id: "sample-2",
    quote: {
      fr: "Un cocktail pour quatre-vingts invités pour le lancement de notre collection. La table était magnifique, tout était prêt avant l'arrivée des premiers invités, et toute la soirée on nous a demandé le nom du traiteur.",
      nl: "Een receptie voor tachtig gasten voor de lancering van onze collectie. De tafel was prachtig, alles stond klaar voor de eerste gasten aankwamen, en de hele avond vroeg men ons wie de catering deed.",
      en: "Drinks for eighty guests for the launch of our collection. The table was beautiful, everything was ready before the first guests arrived, and all evening people asked us who the caterer was.",
    },
    name: "Julien M.",
    company: "Lancement de produit",
  },
  {
    _id: "sample-3",
    quote: {
      fr: "Les jus pressés à froid sont devenus notre rituel du matin au bureau. On commande la veille, ils arrivent avant neuf heures, et le jus vert a désormais ses fidèles dans chaque équipe.",
      nl: "De koudgeperste sappen zijn ons ochtendritueel op kantoor geworden. We bestellen de dag ervoor, ze komen voor negen uur aan, en het groene sap heeft nu fans in elk team.",
      en: "The cold-pressed juices have become our morning ritual at the office. We order the day before, they arrive before nine, and the green juice now has its regulars in every team.",
    },
    name: "Sarah L.",
    company: "Agence de design",
  },
  {
    _id: "sample-4",
    quote: {
      fr: "Commande passée le matin pour le lendemain, retrait à l'atelier en cinq minutes, sur le chemin du travail. Le banana bread n'a pas passé la matinée. Simple, rapide et délicieux : on y retourne chaque semaine.",
      nl: "'s Ochtends besteld voor de volgende dag, in vijf minuten afgehaald in het atelier, op weg naar het werk. Het bananenbrood overleefde de ochtend niet. Eenvoudig, snel en heerlijk: we gaan elke week terug.",
      en: "Ordered in the morning for the next day, collected from the atelier in five minutes on the way to work. The banana bread did not survive the morning. Simple, quick and delicious: we go back every week.",
    },
    name: "Thomas V.",
    company: null,
  },
  {
    _id: "sample-5",
    quote: {
      fr: "Des options végétariennes et sans gluten qui ne font pas figure de plan B. Sur deux jours de séminaire, chacun a trouvé de quoi se régaler, et les allergies étaient indiquées clairement sur chaque plat.",
      nl: "Vegetarische en glutenvrije opties die niet als noodoplossing aanvoelen. Twee seminariedagen lang vond iedereen iets lekkers, en de allergenen stonden duidelijk bij elk gerecht.",
      en: "Vegetarian and gluten-free options that never felt like plan B. Over two days of seminar everyone found something to enjoy, and the allergens were clearly marked on every dish.",
    },
    name: "Inès B.",
    company: "Séminaire d'entreprise",
  },
  {
    _id: "sample-6",
    quote: {
      fr: "Une équipe attentive du premier message à la livraison. Ils nous ont aidés à composer le menu, ont livré à l'heure dans un lieu difficile d'accès, et tout était parfait. On recommande sans hésiter.",
      nl: "Een attent team, van het eerste bericht tot de levering. Ze hielpen ons het menu samen te stellen, leverden op tijd op een moeilijk bereikbare plek, en alles was perfect. Een echte aanrader.",
      en: "An attentive team from the first message to the delivery. They helped us put the menu together, delivered on time to a hard-to-reach venue, and everything was perfect. We recommend them without hesitation.",
    },
    name: "Marc et Léa",
    company: "Dîner privé",
  },
];
