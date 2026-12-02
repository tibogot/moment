import { defineField, defineType } from "sanity";
import { photoRules } from "../objects/photoRules";
import { CaseIcon } from "@sanity/icons/Case";

/**
 * The two photographs on /coffee (27 November 2026). A singleton, pinned by
 * `sanity/structure.ts` to the document id `coffeePage`.
 *
 * The owners' coffee counter (27 November 2026): they asked for one or two
 * photos of it; a slot here lets them place and later change them without us. Same
 * rules as the home's photographs: no alt text (decorative in the layout, the
 * page title carries the meaning), and an empty slot keeps the built-in one.
 */
export const coffeePage = defineType({
  name: "coffeePage",
  title: "Page Comptoir café",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({
      name: "firstImage",
      title: "Photo d'ouverture",
      type: "image",
      description:
        "La grande photo plein écran en haut de la page, sous le titre. Le comptoir en service, idéalement. Elle est recadrée différemment sur un téléphone et sur un écran large : après l'avoir chargée, cliquez sur l'icône de recadrage (« Rogner l'image ») et placez le point important.",
      options: { hotspot: true },
      validation: photoRules(2400),
    }),
    defineField({
      name: "secondImage",
      title: "Photo « Nos partenaires »",
      type: "image",
      description:
        "À côté de « Nos partenaires » (MOK Coffee, Matcha Mates), plus bas sur la page. Le café, le matcha ou le barista au travail. En hauteur (portrait).",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Page Comptoir café" }),
  },
});
