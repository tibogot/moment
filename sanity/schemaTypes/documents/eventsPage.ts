import { defineField, defineType } from "sanity";
import { photoRules } from "../objects/photoRules";
import { CalendarIcon } from "@sanity/icons/Calendar";

/**
 * The two photographs on /events (27 November 2026). A singleton, pinned by
 * `sanity/structure.ts` to the document id `eventsPage`.
 *
 * The owners asked for photos of their own event tables, which they would
 * send; a slot here lets them place and later change them without us. Same
 * rules as the home's photographs: no alt text (decorative in the layout, the
 * page title carries the meaning), and an empty slot keeps the built-in one.
 */
export const eventsPage = defineType({
  name: "eventsPage",
  title: "Page Événements",
  type: "document",
  icon: CalendarIcon,
  fields: [
    defineField({
      name: "firstImage",
      title: "Photo d'ouverture",
      type: "image",
      description:
        "La grande photo plein écran en haut de la page, sous le titre ; aussi celle du menu « Événements ». Une table dressée, un buffet. Elle est recadrée différemment sur un téléphone et sur un écran large : après l'avoir chargée, cliquez sur l'icône de recadrage (« Rogner l'image ») et placez le point important.",
      options: { hotspot: true },
      validation: photoRules(2400),
    }),
    defineField({
      name: "secondImage",
      title: "Deuxième photo",
      // Hidden on 2 December 2026: the page shows no second photo (the
      // designer's call on what it could become is pending). A photo
      // already chosen stays stored.
      hidden: true,
      type: "image",
      description:
        "La photo plus petite, à droite et plus bas. Un détail (fleurs, plateau, comptoir) répond bien à la grande. En hauteur aussi. Aujourd'hui, case vide : une photo d'illustration, à remplacer par l'une des vôtres.",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Page Événements" }),
  },
});
