import { defineField, defineType } from "sanity";
import { photoRules } from "../objects/photoRules";
import { SHOW_ABOUT_PHOTOS } from "../../features";
import { HomeIcon } from "@sanity/icons/Home";
import en from "@/lib/i18n/dictionaries/en.json";
import fr from "@/lib/i18n/dictionaries/fr.json";
import nl from "@/lib/i18n/dictionaries/nl.json";
import { localeFieldWithPlaceholders } from "../objects/locale";

/**
 * The photographs on the home page. A singleton, pinned by
 * `sanity/structure.ts` to the document id `homePage`.
 *
 * Images before copy, deliberately. A photograph has no language: replacing one
 * replaces it on all three versions of the site in a single gesture, where a
 * paragraph moved into the Studio would need writing three times and would go
 * stale in two of them the first time it was edited in a hurry.
 *
 * Only the slots that exist today, in the order they come down the home
 * (2 December 2026): the hero's words, signature and photo, the three cards
 * of « Pour chaque moment », la cuisine, la livraison, then the « Nos
 * produits » menu's photo. Hidden at the end: the hero's old tone setting
 * and « La table », both read by nothing now. A field offered here
 * that nothing renders would teach the owners not to trust the screen; an
 * empty one leaves the built-in photograph in place.
 *
 * And the hero's two texts (25 November 2026), the one piece of copy here:
 * the line most likely to change with the season. Both fall back, field by
 * field and language by language, to the dictionaries' wording.
 *
 * There is no alt-text field on purpose: every one of these is decorative in
 * the layout — the headline beside the hero and the panel titles carry the
 * meaning, and the components render them with an empty `alt` so screen readers
 * skip past rather than announcing a photograph twice.
 */
export const homePage = defineType({
  name: "homePage",
  title: "Page d'accueil",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "heroLead",
      title: "Grands mots de l'ouverture",
      ...localeFieldWithPlaceholders("string", {
        fr: fr.home.heroPhoto.lead,
        nl: nl.home.heroPhoto.lead,
        en: en.home.heroPhoto.lead,
      }),
      description:
        "Les grands mots au centre de la photo d'ouverture, l'un sous l'autre. Séparez-les par un point médian « · » : « Brunch · Lunch · Catering · Coffee cart ». Le texte en gris est celui affiché aujourd'hui : laissez la case vide pour le garder. Le néerlandais et l'anglais sont facultatifs : sans traduction, le français s'affiche.",
    }),

    defineField({
      name: "heroHeadline",
      title: "Signature",
      // One box, not three: the headline is the brand's slogan ("Life is
      // moments"), in English and the same on all three versions of the site.
      // The site's wording shown, greyed, while the box is empty.
      type: "string",
      placeholder: fr.home.heroPhoto.headline.replace(/\s+/g, " "),
      description:
        "Votre signature, en petit entre parenthèses sous les grands mots de la photo d'ouverture, la même dans les trois langues. Le texte en gris est celui affiché aujourd'hui : laissez la case vide pour le garder, ou écrivez par-dessus. Les parenthèses sont ajoutées par le site.",
    }),

    defineField({
      name: "heroImage",
      title: "Photo d'ouverture",
      type: "image",
      description:
        "La grande photo plein écran en haut de la page d'accueil. Elle est recadrée très différemment sur un téléphone et sur un écran large — après l'avoir chargée, cliquez sur l'icône de recadrage en haut à droite de la photo (« Rogner l'image ») et placez le point important, c'est lui qui reste toujours visible.",
      options: { hotspot: true },
      validation: photoRules(2400),
    }),

    defineField({
      name: "eventsImage",
      title: "Photo « Événements »",
      type: "image",
      description:
        "La carte « Événements » de la section « Pour chaque moment », qui mène à la page Événements. Une de vos tables d'événement, idéalement.",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    defineField({
      name: "companiesImage",
      title: "Photo « Entreprises & catering »",
      type: "image",
      description:
        "La carte « Entreprises & catering » de la section « Pour chaque moment », qui mène à la page Événements.",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    defineField({
      name: "coffeeImage",
      title: "Photo « Comptoir café »",
      type: "image",
      description:
        "La carte « Comptoir café » de la section « Pour chaque moment », qui mène à la page Comptoir café.",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    defineField({
      name: "kitchenImage",
      title: "Photo « La cuisine »",
      type: "image",
      description:
        "La grande photo en hauteur à droite du texte « Dans notre atelier à Forest », après la section « Pour chaque moment ».",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    defineField({
      name: "deliveryImage",
      title: "Photo « Livraison »",
      type: "image",
      description:
        "La grande photo en hauteur à gauche du texte « Nous vous livrons », sur fond bleu.",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    defineField({
      name: "shopMenuImage",
      // Shown since 2 December 2026 (sanity/features.ts).
      hidden: !SHOW_ABOUT_PHOTOS,
      title: "Photo du menu « Nos produits »",
      type: "image",
      description:
        "Le menu qui s'ouvre au survol de « Nos produits » dans la barre du haut : la photo affichée tant qu'aucune famille n'est survolée (au survol, chaque famille montre la photo de sa collection Shopify). En hauteur (portrait).",
      options: { hotspot: true },
      validation: photoRules(1600),
    }),

    /**
     * Which way the type goes over the photograph. Chosen by a person, not
     * computed: a photo is rarely light or dark all over, and it is cropped
     * differently on a phone, so what matters is the part under the text on
     * both — which an eye sees and an average colour does not. Drives the
     * hero's text and lines and the navbar while it is transparent over it.
     */
    defineField({
      name: "heroTone",
      title: "La photo d'ouverture est…",
      type: "string",
      // Hidden on 2 December 2026: the hero since 1 December (the Flip
      // reveal) always sets white type over a light veil and reads nothing
      // here. A value already chosen stays stored.
      hidden: true,
      description:
        "« Sombre » (texte et menu en blanc) convient à la plupart des photos : un voile sombre très léger est posé dessus pour que le texte et le menu blancs se lisent. Après avoir changé la photo ou ce réglage, vérifiez sur le site, sur ordinateur et sur téléphone, que la signature et le menu se lisent bien.",
      options: {
        list: [
          { title: "Sombre : texte et menu en blanc", value: "dark" },
          { title: "Claire : texte et menu en noir", value: "light" },
        ],
        layout: "radio",
      },
      initialValue: "dark",
    }),

    defineField({
      name: "hostingImage",
      title: "Photo « La table »",
      type: "image",
      // The section left the home on 27 November 2026 (the owners' request).
      hidden: true,
      description: "La grande photo verticale à droite du texte « La table ».",
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: { media: "heroImage" },
    prepare({ media }) {
      return { title: "Page d'accueil", subtitle: "Photographies", media };
    },
  },
});
