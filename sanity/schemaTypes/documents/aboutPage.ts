import { defineField, defineType } from "sanity";
import { UsersIcon } from "@sanity/icons/Users";
import { photoRules } from "../objects/photoRules";

/**
 * The photographs of /about and of the "À propos" menu in the navbar (29
 * November 2026). A singleton, pinned by `sanity/structure.ts` to the
 * document id `aboutPage`.
 *
 * One slot per place the page shows a photo today. Same rules as the other
 * pages' photographs: no alt text (decorative in the layout), and an empty
 * slot keeps the built-in one — one of Moment's own photos since 2 December
 * 2026, no stock photo left.
 */
const slot = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: "image",
    description,
    options: { hotspot: true },
    validation: photoRules(1600),
  });

export const aboutPage = defineType({
  name: "aboutPage",
  title: "Page À propos",
  type: "document",
  icon: UsersIcon,
  groups: [
    { name: "page", title: "Page À propos", default: true },
    { name: "menu", title: "Menu « À propos »" },
  ],
  // In the page's order (2 December 2026): the photos the page shows
  // today, then the menu's. The slots of sections since taken off the page
  // (the two staggered photos, the closing one) and the menu's old second
  // photo are hidden, not deleted: a photo already chosen stays stored.
  fields: [
    {
      ...slot(
        "wideImage",
        "Grande photo, en haut",
        "Toute la largeur, juste après « Pourquoi ( moment ) ? ». Une photo en largeur (paysage) : l'atelier, l'équipe au travail.",
      ),
      group: "page",
    },
    {
      ...slot(
        "storyImage",
        "Photo de « Notre histoire »",
        "À côté du texte « Notre histoire ». En hauteur (portrait).",
      ),
      group: "page",
    },
    {
      ...slot(
        "principlesImage",
        "Photo de « Nos valeurs »",
        "À côté des quatre valeurs (la liste qui s'ouvre). En hauteur (portrait).",
      ),
      group: "page",
    },
    {
      ...slot(
        "valuesImage",
        "Photo de « Ce que nous faisons »",
        "Sous le premier paragraphe de « Ce que nous faisons », à côté du second. En hauteur (portrait).",
      ),
      group: "page",
    },
    {
      ...slot(
        "menuFirstImage",
        "Photo du menu « À propos »",
        "La photo du menu qui s'ouvre au survol de « À propos » dans la barre du haut, à droite. En hauteur (portrait).",
      ),
      group: "menu",
    },
    {
      ...slot("pairFirstImage", "Duo de photos : la grande", ""),
      group: "page",
      hidden: true,
    },
    {
      ...slot("pairSecondImage", "Duo de photos : la petite", ""),
      group: "page",
      hidden: true,
    },
    {
      ...slot("closingImage", "Grande photo, en bas", ""),
      group: "page",
      hidden: true,
    },
    {
      ...slot("menuSecondImage", "Menu : deuxième photo", ""),
      group: "menu",
      hidden: true,
    },
  ],
  preview: {
    select: { media: "wideImage" },
    prepare: ({ media }) => ({
      title: "Page À propos",
      subtitle: "Photographies",
      media,
    }),
  },
});
