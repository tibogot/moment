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
 * slot keeps the built-in one. How many photos the page keeps is still open
 * (Thibault, 29 November): when the design settles, the slots follow.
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
  fields: [
    {
      ...slot(
        "wideImage",
        "Grande photo, en haut",
        "Toute la largeur, après l'introduction. Une photo en largeur (paysage) : l'atelier, l'équipe au travail. Case vide : une photo d'illustration.",
      ),
      group: "page",
    },
    {
      ...slot(
        "storyImage",
        "Photo de l'histoire",
        "À côté de « Notre histoire ». En hauteur (portrait). Case vide : une photo d'illustration.",
      ),
      group: "page",
    },
    {
      ...slot(
        "pairFirstImage",
        "Duo de photos : la grande",
        "La plus grande des deux photos décalées, à gauche. En hauteur (portrait). Case vide : une photo d'illustration.",
      ),
      group: "page",
    },
    {
      ...slot(
        "pairSecondImage",
        "Duo de photos : la petite",
        "La plus petite, à droite et plus bas. Un détail répond bien à la grande. En hauteur (portrait). Case vide : une photo d'illustration.",
      ),
      group: "page",
    },
    {
      ...slot(
        "closingImage",
        "Grande photo, en bas",
        "Toute la largeur, plus bas sur la page, avant les informations pratiques. En largeur (paysage). Case vide : une photo d'illustration.",
      ),
      group: "page",
    },
    {
      ...slot(
        "menuFirstImage",
        "Menu : première photo",
        "Le menu qui s'ouvre au survol de « À propos » dans la barre du haut, à gauche des deux photos. En hauteur (portrait). Case vide : une photo d'illustration.",
      ),
      group: "menu",
    },
    {
      ...slot(
        "menuSecondImage",
        "Menu : deuxième photo",
        "Le même menu, la photo de droite. En hauteur (portrait). Case vide : une photo d'illustration.",
      ),
      group: "menu",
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
