import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { CellGrid } from "@/components/v2/CellGrid";
import { LabelMark } from "@/components/v2/LabelMark";
import { ProductCell } from "@/components/v2/ProductCell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/shopify/products";
import { cn } from "@/lib/utils";
import { GridReadout, TokenSpec, TypeSpec } from "./Live";

/**
 * Moment's design system (1 December 2026), for Rond Carré: the palette,
 * every type style, the grid and its spacing, the components — rendered with
 * the site's own classes and tokens, and measured live (./Live), so it is
 * always what the site is. Not linked, not indexed; French only (a reference
 * for the agency).
 */
export const metadata: Metadata = {
  title: "Moment — Design system",
  robots: { index: false, follow: false },
};

function Section({
  index,
  title,
  lead,
  sky = false,
  children,
}: {
  index: string;
  title: string;
  lead?: string;
  sky?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={`s${index}`}
      className={cn("relative w-full", sky ? "cta-on-sky bg-sky" : "bg-cream")}
    >
      <CellGrid
        lineClassName={sky ? "bg-cream" : "bg-sky"}
        bands={false}
        cells={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid gap-y-[4svh] py-[9svh]"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/-2] grid min-w-0 gap-4 px-(--v2-pad) md:grid-cols-2 md:gap-x-(--grid-gutter)">
          <div>
            <p className="text-label flex items-baseline gap-2">
              <LabelMark />
              {index}
            </p>
            <h2 className="text-title mt-[2svh]">{title}</h2>
          </div>
          {lead && <p className="text-body self-end md:max-w-[46ch]">{lead}</p>}
        </div>
        <div className="col-[2/-2] min-w-0 px-(--v2-pad)">{children}</div>
      </div>
    </section>
  );
}

const COLORS = [
  {
    name: "Noir",
    hex: "#000000",
    rgb: "0 0 0",
    cmyk: "30 30 30 100",
    use: "Le texte, les titres, le logo sur crème.",
    swatch: "bg-black",
    ink: "text-cream",
  },
  {
    name: "Bleu ciel",
    hex: "#A7C5EE",
    rgb: "167 197 238",
    cmyk: "30 17 0 07 · Pantone 2717 C",
    use: "Les lignes de la grille, les boutons, les fonds de section, les chiffres.",
    swatch: "bg-sky",
    ink: "text-black",
  },
  {
    name: "Crème",
    hex: "#F8F7F2",
    rgb: "248 247 242",
    cmyk: "00 00 02 03 · Pantone P 1-1 C",
    use: "Le fond du site, le texte sur photo et sur bleu.",
    swatch: "bg-cream border border-sky",
    ink: "text-black",
  },
];

const TYPE: {
  className: string;
  name: string;
  usage: string;
  sample: string;
}[] = [
  {
    className: "text-display",
    name: "Display",
    usage:
      "Le titre propre à chaque page (Nos produits, Contact, pages légales).",
    sample: "Nos produits",
  },
  {
    className: "text-hero",
    name: "Hero",
    usage: "Les mots empilés du hero de l'accueil, le titre des heros de page.",
    sample: "Brunch Lunch",
  },
  {
    className: "text-headline",
    name: "Headline",
    usage:
      "Le titre principal d'une section d'ouverture : l'intro de l'accueil, Où nous trouver.",
    sample: "Brunchs et lunchs partout en Belgique",
  },
  {
    className: "text-title",
    name: "Title",
    usage:
      "Le titre d'une section : Pour chaque moment, Pourquoi nous, les formulaires.",
    sample: "Pour chaque moment",
  },
  {
    className: "text-heading",
    name: "Heading",
    usage:
      "Un titre dans une section : les colonnes de Nos valeurs, les cartes d'actualités.",
    sample: "Une préparation artisanale",
  },
  {
    className: "text-numeral",
    name: "Numéral",
    usage: "Les grands chiffres bleus : étapes de la FAQ, Pourquoi nous.",
    sample: "01 02 03",
  },
  {
    className: "text-label",
    name: "Label",
    usage: "Les étiquettes de section, les onglets, les titres de champ.",
    sample: "Pour chaque moment",
  },
  {
    className: "text-button",
    name: "Bouton",
    usage: "Les capitales des boutons et appels à l'action.",
    sample: "Choisir vos plats",
  },
  {
    className: "text-body",
    name: "Corps",
    usage: "Le texte courant.",
    sample:
      "Tous nos produits sont préparés dans notre atelier à Forest, où nous pressons également nos jus à froid.",
  },
  {
    className: "text-body-small",
    name: "Corps petit",
    usage: "Les textes de carte, les notes sous un bloc.",
    sample: "Un service traiteur complet, où chaque détail compte.",
  },
  {
    className: "text-caption",
    name: "Légende",
    usage:
      "Les listes et notes en face légère : colonnes du pied de page, sous-liens.",
    sample: "Rue des Glands 21A, 1190 Forest",
  },
  {
    className: "text-fine",
    name: "Petits caractères",
    usage: "La bande légale, les notes de cookies.",
    sample: "© 2026 Moment · Mentions légales · Confidentialité",
  },
  {
    className: "text-card-title",
    name: "Titre de carte",
    usage: "Le nom du produit sur sa carte (taille liée à la cellule).",
    sample: "Bagel saumon 1/2",
  },
  {
    className: "text-card-meta",
    name: "Ligne de carte",
    usage: "La ligne sous le nom : régime, Cold Pressed Juice.",
    sample: "(gf, vg)",
  },
  {
    className: "text-card-price",
    name: "Prix de carte",
    usage: "Le prix sur la carte.",
    sample: "7,50 €",
  },
  {
    className: "text-badge",
    name: "Badge",
    usage:
      "Le plus petit : épuisé, promo, jours du calendrier sur mobile. Jamais sous 10px.",
    sample: "Épuisé",
  },
];

const TOKENS = [
  {
    token: "--grid-margin",
    name: "Marge",
    usage: "Entre le bord de l'écran et la grille : la colonne hors cadre.",
  },
  {
    token: "--s-cell-w",
    name: "Cellule (largeur)",
    usage: "Une colonne de la grille ; la hauteur est 4/3 de la largeur.",
  },
  {
    token: "--s-cell-h",
    name: "Cellule (hauteur)",
    usage: "Une rangée : les sections se comptent en rangées.",
  },
  {
    token: "--grid-band",
    name: "Bande",
    usage:
      "La hauteur de la barre de navigation et l'espace entre le cadre et une section.",
  },
  {
    token: "--grid-gutter",
    name: "Gouttière",
    usage: "Entre deux colonnes de texte côte à côte.",
  },
  {
    token: "--v2-pad",
    name: "Padding de cellule",
    usage:
      "Le retrait de tout contenu par rapport à une ligne : texte, photo, carte. Rien ne touche une ligne.",
  },
  {
    token: "--grid-line",
    name: "Ligne",
    usage: "L'épaisseur des lignes de la grille.",
  },  // The spacing scale (2 December 2026, step 1).
  {
    token: "--space-section",
    name: "Espace de section",
    usage:
      "Au-dessus et au-dessous du contenu d'une section : une rangée sur ordinateur et tablette, une demi-rangée sur téléphone.",
  },
  {
    token: "--space-head",
    name: "Rangée de titre",
    usage:
      "La première rangée d'une section, son label en bas : une rangée, trois quarts sur téléphone (le label à ~60 px de la ligne).",
  },
  {
    token: "--space-block",
    name: "Espace de bloc",
    usage:
      "Entre le label ou le titre d'une section et son contenu : 48 px, 32 px sur téléphone.",
  },
  {
    token: "--space-tight",
    name: "Espace serré",
    usage:
      "Entre un titre et son texte, un texte et son bouton : 24 px, 16 px sur téléphone.",
  },
];

function SlideButton({
  variant,
  label,
}: {
  variant?: "ink" | "block";
  label: string;
}) {
  return (
    <Link
      href="#"
      className={cn(
        "cta-slide inline-flex items-center border px-3 py-3.5",
        variant === "ink" && "cta-ink",
        variant === "block" && "cta-block",
      )}
    >
      <span className="text-button inline-flex items-center gap-2">
        {label}
        <span data-cta-arrow aria-hidden>
          &rarr;
        </span>
      </span>
    </Link>
  );
}

function Spec({
  name,
  note,
  children,
}: {
  name: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 content-start gap-4 border-t border-sky py-[3svh]">
      <p className="text-label">{name}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
      <p className="text-body-small max-w-[40ch] opacity-70">{note}</p>
    </div>
  );
}

export default async function DesignSystem({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, products] = await Promise.all([
    getDictionary(locale),
    getProducts(locale),
  ]);
  const cards = products.filter((p) => p.imageUrl).slice(0, 2);

  return (
    <>
      <div className="v2">
        {/* Opening */}
        <section
          className="relative w-full bg-cream"
          style={{ paddingTop: "calc(var(--grid-band) - var(--grid-line))" }}
        >
          <CellGrid
            lineClassName="bg-sky"
            bands={false}
            cells={false}
            readout={false}
            subdivide={2}
          />
          <div
            className="relative grid gap-y-[4svh] py-[9svh]"
            style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
          >
            <div className="col-[2/-2] px-(--v2-pad)">
              <p className="text-label">Moment · Rond Carré Studio · 2026</p>
              <h1 className="text-display mt-[3svh]">Design system</h1>
            </div>
            <div className="col-[2/-2] grid gap-4 px-(--v2-pad) md:grid-cols-2 md:gap-x-(--grid-gutter)">
              <p className="text-body md:max-w-[46ch]">
                Les fondations et les composants du site, rendus avec ses
                propres styles. Les tailles, les couleurs et les espacements
                sont mesurés en direct : quand un style change dans le code,
                cette page change avec lui.
              </p>
              <ol className="text-label grid grid-cols-2 gap-x-6 gap-y-2">
                {[
                  "01 Couleurs",
                  "02 Typographie",
                  "03 Grille",
                  "04 Espacements",
                  "05 Boutons",
                  "06 Liens et onglets",
                  "07 Champs",
                  "08 Cartes",
                  "09 Marque",
                ].map((item, i) => (
                  <li key={item}>
                    <a
                      href={`#s${String(i + 1).padStart(2, "0")}`}
                      className="animated-underline"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <Section
          index="01"
          title="Couleurs"
          lead="Trois couleurs, et seulement trois : celles de la charte. Pas de teinte intermédiaire."
        >
          <div className="grid gap-(--v2-pad) md:grid-cols-3">
            {COLORS.map((c) => (
              <div key={c.hex} className="min-w-0">
                <div
                  className={cn(
                    "flex h-[calc(var(--s-cell-h)*1.5)] items-end p-(--v2-pad)",
                    c.swatch,
                    c.ink,
                  )}
                >
                  <span className="text-heading">{c.name}</span>
                </div>
                <dl className="text-caption mt-4 grid grid-cols-[5rem_1fr] gap-y-1 tabular-nums">
                  <dt className="text-label">HEX</dt>
                  <dd>{c.hex}</dd>
                  <dt className="text-label">RGB</dt>
                  <dd>{c.rgb}</dd>
                  <dt className="text-label">CMYK</dt>
                  <dd>{c.cmyk}</dd>
                </dl>
                <p className="text-body-small mt-3 text-black/70">{c.use}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          index="02"
          title="Typographie"
          lead="Owners Narrow Bold pour ce qu'on lit en titre, Owners Medium pour l'interface (barre, boutons, onglets, étiquettes), Archivo Light pour le texte. Les tailles affichées sont celles de cet écran."
        >
          <div
            style={
              {
                "--card-title": "max(19px, calc(var(--s-cell-h) * 0.2))",
              } as CSSProperties
            }
          >
            {TYPE.map((t) => (
              <TypeSpec
                key={t.className}
                className={t.className}
                name={t.name}
                usage={t.usage}
              >
                {t.sample}
              </TypeSpec>
            ))}
          </div>
        </Section>

        <Section
          index="03"
          title="Grille"
          lead="La grille de la marque est un calendrier : des cellules 3/4, 16 colonnes sur ordinateur, 12 sur tablette, 4 sur téléphone. Toute section se compte en cellules ; ses lignes sont celles du cadre."
        >
          <div className="relative">
            <GridReadout />
          </div>
        </Section>
        <section className="relative w-full bg-cream" aria-hidden>
          <CellGrid
            lineClassName="bg-sky"
            bands={false}
            readout={false}
            subdivide={2}
          />
          <div
            className="relative grid"
            style={{
              gridTemplateColumns: "var(--s-grid-columns)",
              gridTemplateRows: "repeat(3, var(--s-cell-h))",
            }}
          >
            <div
              data-grid-hole
              className="col-[2/span_2] row-[1/span_2] p-(--v2-pad) md:col-[3/span_3] lg:col-[3/span_4]"
            >
              <div className="h-full bg-sky" />
            </div>
            <div
              data-grid-hole
              className="col-[4/span_2] row-[2/span_2] p-(--v2-pad) md:col-[8/span_4] lg:col-[10/span_5]"
            >
              <div className="flex h-full items-end bg-black p-(--v2-pad)">
                <span className="text-label text-cream">
                  Bloc de 5 × 2 cellules, retrait d&apos;un padding
                </span>
              </div>
            </div>
          </div>
        </section>

        <Section
          index="04"
          title="Espacements"
          lead="Un seul système : tout se mesure en cellules, bandes et padding de cellule. Les valeurs suivent la largeur de l'écran."
        >
          {TOKENS.map((t) => (
            <TokenSpec
              key={t.token}
              token={t.token}
              name={t.name}
              usage={t.usage}
            />
          ))}
        </Section>

        <Section
          index="05"
          title="Boutons"
          lead="Un seul bouton : le bloc bleu, ses capitales, sa flèche. Au survol, le crème entre par la gauche, sur la courbe de la révélation des titres, et ressort par la droite. Sur une section bleue, le bouton est crème et le bleu y entre. Survolez-les."
        >
          <div className="grid gap-x-(--grid-gutter) md:grid-cols-2 lg:grid-cols-4">
            <Spec
              name="Bouton"
              note="Le lien principal d'une section : Choisir vos plats, Nous contacter, Tous les produits. Classe .cta-slide."
            >
              <SlideButton label="Choisir vos plats" />
            </Spec>
            <Spec
              name="Pleine largeur"
              note="Dans le panier et sur la fiche produit : Ajouter au panier, Passer commande."
            >
              <Link
                href="#"
                className="cta-slide text-button block w-full border px-3 py-3.5 text-center"
              >
                Ajouter au panier
              </Link>
            </Spec>
            <Spec
              name="Désactivé"
              note="Tant qu'il manque une information : 40 % d'opacité, pas de survol."
            >
              <span className="text-button inline-flex items-center gap-2 border border-sky bg-sky px-3 py-3.5 opacity-40">
                Ajouter au panier
              </span>
            </Spec>
            <Spec
              name="Mouvement réduit"
              note="Sur écran tactile, ou si le visiteur réduit les animations : le fond change de couleur, sans glisser."
            >
              <span className="text-body-small">Automatique</span>
            </Spec>
          </div>
        </Section>
        <Section index="05" title="Boutons sur bleu" sky>
          <div className="grid gap-x-(--grid-gutter) md:grid-cols-2 lg:grid-cols-4">
            <Spec
              name="Bouton sur bleu"
              note="Crème sur une section bleue (Livraison, le pied de page bleu) ; le bleu entre au survol. Classe .cta-slide.cta-slide-sky."
            >
              <SlideButton label="Nous contacter" />
            </Spec>
          </div>
          <p className="text-body-small mt-[3svh] max-w-[60ch]">
            Les autres pistes essayées (glisse noire, bloc) restent sur la page
            de travail /v2/cta.
          </p>
        </Section>

        <Section
          index="06"
          title="Liens et onglets"
          lead="Le texte souligné au survol pour les liens secondaires ; les onglets en capitales, l'actif souligné."
        >
          <div className="grid gap-x-(--grid-gutter) md:grid-cols-3">
            <Spec
              name="Lien"
              note="Le trait se dessine de gauche à droite au survol."
            >
              <Link
                href="#"
                className="text-label group inline-flex items-center gap-2"
              >
                <span className="animated-underline">Tous les produits</span>
                <span
                  aria-hidden
                  className="transition-transform duration-500 group-hover:translate-x-1.5"
                >
                  &rarr;
                </span>
              </Link>
            </Spec>
            <Spec name="Onglets" note="L'actif plein, les autres à 50 %.">
              <span
                className="text-label animated-underline"
                aria-selected="true"
                role="tab"
              >
                Brunch
              </span>
              <span className="text-label animated-underline opacity-50">
                Lunch
              </span>
              <span className="text-label animated-underline opacity-50">
                Pause
              </span>
            </Spec>
            <Spec
              name="Choix"
              note="Les options d'un formulaire : cadre bleu, bleu une fois choisi."
            >
              <span className="text-button border border-sky px-3 py-2.5">
                Privé
              </span>
              <span className="text-button border border-sky bg-sky px-3 py-2.5">
                Professionnel
              </span>
            </Spec>
          </div>
        </Section>

        <Section
          index="07"
          title="Champs"
          lead="Un formulaire est un tableau de cellules : le titre du champ en capitales, la saisie en Archivo, « optionnel » à côté, l'erreur en dessous, la cellule en bleu."
        >
          <div className="grid gap-px border border-sky bg-sky md:grid-cols-2">
            <div className="bg-cream px-(--v2-pad) py-5">
              <p className="text-label">Nom</p>
              <p className="text-body-small mt-3 text-black/60">Votre nom</p>
            </div>
            <div className="bg-cream px-(--v2-pad) py-5">
              <p className="text-label">
                Téléphone{" "}
                <span className="text-caption normal-case text-black/60">
                  optionnel
                </span>
              </p>
              <p className="text-body-small mt-3 text-black/60">+32</p>
            </div>
            <div className="bg-sky px-(--v2-pad) py-5 md:col-span-2">
              <p className="text-label">E-mail</p>
              <p className="text-body-small mt-3">vous@exemple</p>
              <p className="text-body mt-2.5">
                Cette adresse semble incomplète.
              </p>
            </div>
          </div>
        </Section>

        <Section
          index="08"
          title="Cartes"
          lead="Une carte est une boîte à elle, posée dans ses cellules avec un padding de retrait : le nom sur une cellule et quart, la photo en dessous. Elle se remplit de bleu au survol."
        >
          <ul
            className="grid grid-cols-2 md:grid-cols-4"
            style={
              {
                "--card-title": "max(19px, calc(var(--s-cell-h) * 0.2))",
              } as CSSProperties
            }
          >
            {cards.map((product) => (
              <li
                key={product.id}
                className="group relative h-[calc(var(--s-cell-h)*3)] md:h-[calc(var(--s-cell-h)*4)]"
              >
                <ProductCell
                  product={product}
                  soldOutLabel={dict.product.soldOut}
                  saleLabel={dict.product.sale}
                  dietLabels={dict.shop.filters.tags}
                  juiceLabel={dict.product.juiceLabel}
                  sizes="25vw"
                />
              </li>
            ))}
          </ul>
        </Section>

        <Section
          index="09"
          title="Marque"
          lead="Le logotype, le monogramme et la marque de section ; le logo ne se déforme ni ne se recolore hors des trois couleurs."
        >
          <div className="grid gap-x-(--grid-gutter) gap-y-[4svh] md:grid-cols-3">
            <Spec
              name="Logotype"
              note="Sur crème en noir, sur photo et sur bleu en crème."
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a reference page */}
              <img
                src="/brand/Moment-Logotype.svg"
                alt="( moment )"
                className="h-10 w-auto brightness-0"
              />
            </Spec>
            <Spec name="Monogramme" note="Pour les petits espaces.">
              {/* eslint-disable-next-line @next/next/no-img-element -- a reference page */}
              <img
                src="/brand/Moment-monogram.svg"
                alt="( m )"
                className="h-10 w-auto brightness-0"
              />
            </Spec>
            <Spec
              name="Marque de section"
              note="Le carré bleu devant chaque étiquette de section."
            >
              <span className="text-label flex items-baseline gap-2">
                <LabelMark />
                Pour chaque moment
              </span>
            </Spec>
          </div>
        </Section>
      </div>
      <Footer />
    </>
  );
}
