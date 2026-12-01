"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

/*
 * Moment, as Rond Carré's showcase (2 December 2026, Ononto's conference),
 * set in the agency's own guidelines (docs/brand, "Charte Graphique V2"):
 * landscape pages of 842 × 595 points, cream, sky hairlines — the frame's
 * spines at 57 and 785, its bands at 85 and 510 — the title in Owners
 * Narrow Bold 22.5 at the top left, headings in Owners Medium 18, text in
 * Archivo Condensed Light 12, the ( m ) monogram at the foot. Every size
 * here is in those points, scaled to the screen (--pt), so a page is the
 * guidelines' page at any width.
 *
 * Test page, not linked, not indexed, French only (it is said on stage).
 * Arrows, space or the scroll move page by page.
 */

const W = 842;
const H = 595;
const LEFT = 57;
const RIGHT = 785;
const TOP = 85;
const FOOT = 510;

/** Sizes (type, padding): the smaller of the two scales, so nothing overflows. */
const pt = (n: number) => `calc(var(--pt) * ${n})`;
/** Positions: across in the screen's width, down in its height — the page
    fills the screen and its lines meet its edges (1 December 2026). */
const px = (n: number) => `calc(var(--px) * ${n})`;
const py = (n: number) => `calc(var(--py) * ${n})`;
const SKY = "#a7c5ee";
const CREAM = "#f8f7f2";
const LINE = `max(1px, var(--pt))`;

const NARROW = "var(--font-face-owners-narrow-bold), sans-serif";
const MEDIUM = "var(--font-face-owners-medium), sans-serif";
const LIGHT = "var(--font-face-archivo-light), sans-serif";

function Line({
  x,
  y,
  w,
  h,
  color,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  color: string;
}) {
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        left: px(x),
        top: py(y),
        width: w === undefined ? LINE : px(w),
        height: h === undefined ? LINE : py(h),
        background: color,
      }}
    />
  );
}

/** A diagonal across a cell, as in the guidelines' contents page. */
function Diagonal({
  x,
  y,
  w,
  h,
  color,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: px(x),
        top: py(y),
        width: px(w),
        height: py(h),
        overflow: "visible",
      }}
    >
      <line
        x1={w}
        y1={0}
        x2={0}
        y2={h}
        stroke={color}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Monogram({ color }: { color: string }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        top: py(544),
        left: px(655),
        width: px(115),
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MEDIUM,
        fontSize: pt(13),
        lineHeight: 1,
        color,
      }}
    >
      <span>(</span>
      <span>m</span>
      <span>)</span>
    </div>
  );
}

/** One page: the frame, the title, the monogram; children placed in points. */
function Page({
  title,
  sky = false,
  children,
  frame = true,
}: {
  title?: string;
  sky?: boolean;
  children: ReactNode;
  frame?: boolean;
}) {
  const line = sky ? CREAM : SKY;
  return (
    <section
      data-slide
      // A page is the guidelines' rectangle, centred on black, as a slide
      // on a screen (1 December 2026, the designer): 842 × 595, never
      // stretched, at most 1600 wide.
      className="flex h-svh w-full snap-start items-center justify-center bg-black p-[2svh]"
    >
      <div
        className="relative overflow-hidden"
        style={
          {
            width: `min(100%, calc((100svh - 4svh) * ${W} / ${H}), 1600px)`,
            aspectRatio: `${W} / ${H}`,
            containerType: "inline-size",
            "--px": `calc(100cqw / ${W})`,
            "--py": `calc(100cqw / ${W})`,
            "--pt": `calc(100cqw / ${W})`,
            background: sky ? SKY : CREAM,
            color: sky ? CREAM : "#000",
          } as CSSProperties
        }
      >
        {frame && (
          <>
            <Line x={LEFT} y={0} h={H} color={line} />
            <Line x={RIGHT} y={0} h={H} color={line} />
            <Line x={0} y={TOP} w={W} color={line} />
            <Line x={0} y={FOOT} w={W} color={line} />
          </>
        )}
        {title && (
          <h2
            style={{
              position: "absolute",
              left: px(93),
              top: py(32),
              fontFamily: NARROW,
              fontSize: pt(22.5),
              lineHeight: 1,
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            {title}
          </h2>
        )}
        {children}
        {frame && !sky && <Monogram color="#000" />}
      </div>
    </section>
  );
}

/** A block placed in points. */
function At({
  x,
  y,
  w,
  h,
  children,
  style,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: px(x),
        top: py(y),
        width: px(w),
        height: h === undefined ? undefined : py(h),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const HEADING: CSSProperties = {
  fontFamily: MEDIUM,
  fontSize: pt(18),
  lineHeight: 1.15,
  margin: 0,
};
const BODY: CSSProperties = {
  fontFamily: LIGHT,
  fontSize: pt(12),
  lineHeight: 1.2,
  margin: 0,
};

function Column({
  x,
  w,
  heading,
  items,
}: {
  x: number;
  w: number;
  heading: string;
  items: string[];
}) {
  return (
    <At x={x + 36} y={113} w={w - 60}>
      <h3 style={HEADING}>{heading}</h3>
      <div style={{ marginTop: pt(26), display: "grid", gap: pt(12) }}>
        {items.map((item) => (
          <p key={item} style={BODY}>
            {item}
          </p>
        ))}
      </div>
    </At>
  );
}

/** A photograph in the frame, inset as the guidelines' pictures. */
function Shot({
  src,
  x,
  y,
  w,
  h,
  position = "top",
}: {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  position?: string;
}) {
  return (
    <At x={x} y={y} w={w} h={h} style={{ overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
      <img
        src={src}
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: position,
          display: "block",
        }}
      />
    </At>
  );
}

const CONTENTS = [
  { n: "01", label: "Le projet", row: 0, col: 0 },
  { n: "02", label: "En chiffres", row: 0, col: 5 },
  { n: "03", label: "Commander", row: 1, col: 1 },
  { n: "04", label: "Gérer", row: 1, col: 6 },
  { n: "05", label: "Sous le capot", row: 2, col: 2 },
  { n: "06", label: "Au-delà de Shopify", row: 2, col: 7 },
  { n: "07", label: "De la charte au site", row: 3, col: 0 },
  { n: "08", label: "Sur mobile", row: 3, col: 5 },
];

/** The ordering page: four steps across the frame. */
const STEP_W = (RIGHT - LEFT) / 4;
const JOURNEY = [
  {
    n: "01",
    title: "Choisir son moment",
    text: "Filtres par moment de la journée et par régime, en grille ou en liste.",
    src: "/images/presentation/j1-shop.jpg",
    position: "center top",
  },
  {
    n: "02",
    title: "Le produit",
    text: "Allergènes, ingrédients, minimum de pièces, retrait la veille.",
    src: "/images/presentation/j2-product.jpg",
    position: "60% top",
  },
  {
    n: "03",
    title: "Date et créneau",
    text: "Jours fermés ou complets, créneaux à capacité, délais par produit.",
    src: "/images/presentation/j3-date.jpg",
    position: "15% 20%",
  },
  {
    n: "04",
    title: "Le panier",
    text: "Livraison par zones et par distance, devis au-delà de 70 km, numéro de TVA.",
    src: "/images/presentation/j4-cart.jpg",
    position: "right top",
  },
];

/** The guidelines' pages next to the site's. */
const PAIRS = [
  {
    label: "La grille",
    site_label: "le papier de soie, sur la grille",
    charte: "/images/presentation/charte-grid.jpg",
    site: "/images/presentation/site-grid.jpg",
    position: ["center", "center top"],
  },
  {
    label: "Packaging",
    site_label: "les cartes produits",
    charte: "/images/presentation/charte-packaging.jpg",
    site: "/images/presentation/site-cards.jpg",
    position: ["center", "center top"],
  },
];

const PHONES = [
  "/images/presentation/mobile.jpg",
  "/images/presentation/m2-product.jpg",
  "/images/presentation/m3-shop.jpg",
];

/** The comparison's row height: seven rows under its header. */
const ROW = (FOOT - TOP - 40) / 7;

const FIGURES = [
  {
    n: "0",
    t: "app Shopify ou plugin payant : chaque fonction est codée pour Moment",
  },
  { n: "3", t: "langues complètes, français, néerlandais, anglais" },
  { n: "40+", t: "produits, filtrés par moment de la journée et par régime" },
  { n: "14", t: "types de contenus dans un Studio fait pour l'équipe" },
  { n: "50k", t: "lignes de code écrites pour ce site, environ" },
  { n: "600+", t: "versions livrées en quatre mois" },
  { n: "1", t: "grille, celle de la marque, du logo jusqu'au panier" },
  { n: "100%", t: "du design dessiné pour Moment, sans thème" },
];

/* Against what such a client is usually sold: a Shopify store on a theme,
   with apps, and a WordPress beside it for the content (1 December 2026,
   the designer: Rond Carré is after clients who ask for big Shopify sites). */
const COMPARE = [
  [
    "Design",
    "Un thème Shopify adapté, les gabarits de milliers de boutiques",
    "Dessiné et codé pour la marque, sur sa grille",
  ],
  [
    "Commande",
    "Panier standard ; date et créneau par une app payante",
    "Calendrier, créneaux à capacité, zones sur carte, délais par produit, natifs",
  ],
  [
    "Fonctions",
    "Une app par besoin, des abonnements qui s'additionnent",
    "Codées pour le métier de traiteur, aucun abonnement",
  ],
  [
    "Contenus",
    "Pages et blog limités, ou un WordPress à côté : deux outils",
    "Un Studio unique (Sanity), dans les mots de Moment",
  ],
  [
    "Langues",
    "Une app de traduction, souvent payante",
    "Trois langues natives, vérifiées à chaque version",
  ],
  [
    "Vitesse",
    "Un thème chargé d'apps et de scripts",
    "Pages préparées d'avance, chargement instantané",
  ],
  [
    "Shopify",
    "Tout : vitrine, panier, contenus",
    "Ce qu'il fait le mieux : paiement, commandes, stocks, comptes clients",
  ],
];

export function Deck() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const keys: Record<string, 1 | -1> = {
        ArrowRight: 1,
        ArrowDown: 1,
        PageDown: 1,
        " ": 1,
        ArrowLeft: -1,
        ArrowUp: -1,
        PageUp: -1,
      };
      const dir = keys[event.key];
      if (!dir) return;
      event.preventDefault();
      const slides = [
        ...(ref.current?.querySelectorAll<HTMLElement>("[data-slide]") ?? []),
      ];
      const current = slides.findIndex(
        (slide) => Math.abs(slide.getBoundingClientRect().top) < 10,
      );
      const next =
        slides[Math.min(slides.length - 1, Math.max(0, current + dir))];
      next?.scrollIntoView({ behavior: "smooth" });
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("deck-snap");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("deck-snap");
    };
  }, []);

  const rowH = (FOOT - TOP) / 4;
  const colW = (RIGHT - LEFT) / 10;

  return (
    <div ref={ref} data-deck>
      {/* Cover: sky, cream lines, the title, the logo at the foot. */}
      <Page sky>
        <At x={93} y={113} w={600}>
          <h1
            style={{
              fontFamily: NARROW,
              fontSize: pt(44),
              lineHeight: 0.95,
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            Un e-commerce
            <br />
            sur mesure
          </h1>
          <p
            style={{
              ...BODY,
              fontFamily: MEDIUM,
              fontSize: pt(13),
              marginTop: pt(14),
            }}
          >
            Moment · Rond Carré Studio · 2026
          </p>
        </At>
        <At x={588} y={392} w={160}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
          <img
            src="/brand/Moment-Logotype.svg"
            alt="( moment )"
            style={{ width: "100%" }}
          />
        </At>
      </Page>

      {/* Contents, as the guidelines': numbers, labels, diagonals. */}
      <Page title="Sommaire">
        {[1, 2, 3].map((r) => (
          <Line
            key={`h${r}`}
            x={LEFT}
            y={TOP + r * rowH}
            w={RIGHT - LEFT}
            color={SKY}
          />
        ))}
        {Array.from({ length: 9 }, (_, i) => i + 1).map((c) => (
          <Line
            key={`v${c}`}
            x={LEFT + c * colW}
            y={TOP}
            h={FOOT - TOP}
            color={SKY}
          />
        ))}
        {CONTENTS.map(({ n, label, row, col }, index) => {
          const x = LEFT + col * colW;
          const y = TOP + row * rowH;
          return (
            <div key={n}>
              <At
                x={x}
                y={y}
                w={colW}
                h={rowH}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: NARROW,
                    fontSize: pt(28),
                    lineHeight: 1,
                  }}
                >
                  {n}
                </span>
              </At>
              <At
                x={x + colW + 6}
                y={y + 6}
                w={colW - 12}
                h={rowH - 12}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: MEDIUM,
                    fontSize: pt(7.5),
                    lineHeight: 1.2,
                  }}
                >
                  {label}
                </span>
                <span style={{ fontFamily: MEDIUM, fontSize: pt(7.5) }}>
                  p. {String(index + 3).padStart(2, "0")}
                </span>
              </At>
              <Diagonal x={x + 2 * colW} y={y} w={colW} h={rowH} color={SKY} />
            </div>
          );
        })}
      </Page>

      {/* 01 — the project: the text on the left, the home on the right. */}
      <Page title="01. Le projet">
        <Line x={421} y={TOP} h={FOOT - TOP} color={SKY} />
        <At x={93} y={113} w={300}>
          <h3 style={HEADING}>Un e-commerce entièrement sur mesure</h3>
          <div style={{ marginTop: pt(26), display: "grid", gap: pt(12) }}>
            <p style={BODY}>
              Moment est un traiteur healthy à Bruxelles : brunch, lunch,
              catering et comptoir café. Leurs clients commandent en ligne,
              choisissent leur date, leur créneau et la livraison par zones, en
              trois langues.
            </p>
            <p style={BODY}>
              Rien n’est emprunté à un thème, rien n’est loué à une extension.
              Le design suit la grille de la marque : celle de la charte, une
              grille qui est aussi un calendrier, du logo jusqu’au panier.
            </p>
            <p style={BODY}>Le site est en cours de lancement.</p>
          </div>
        </At>
        <Shot
          src="/images/presentation/home.jpg"
          x={431}
          y={95}
          w={344}
          h={405}
          position="center"
        />
      </Page>

      {/* 02 — in figures, the numerals in sky as the guidelines' grid page. */}
      <Page title="02. En chiffres">
        {[1].map((r) => (
          <Line
            key={r}
            x={LEFT}
            y={TOP + ((FOOT - TOP) / 2) * r}
            w={RIGHT - LEFT}
            color={SKY}
          />
        ))}
        {[1, 2, 3].map((c) => (
          <Line
            key={c}
            x={LEFT + ((RIGHT - LEFT) / 4) * c}
            y={TOP}
            h={FOOT - TOP}
            color={SKY}
          />
        ))}
        {FIGURES.map(({ n, t }, i) => {
          const cw = (RIGHT - LEFT) / 4;
          const ch = (FOOT - TOP) / 2;
          const x = LEFT + (i % 4) * cw;
          const y = TOP + Math.floor(i / 4) * ch;
          return (
            <At
              key={n}
              x={x + 14}
              y={y + 14}
              w={cw - 28}
              h={ch - 28}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontFamily: NARROW,
                  fontSize: pt(54),
                  lineHeight: 0.9,
                  color: SKY,
                }}
              >
                {n}
              </span>
              <span style={BODY}>{t}</span>
            </At>
          );
        })}
      </Page>

      {/* 03 — ordering, as a customer goes: four screens, four steps. */}
      <Page title="03. Commander">
        {[1, 2, 3].map((c) => (
          <Line
            key={c}
            x={LEFT + c * STEP_W}
            y={TOP}
            h={FOOT - TOP}
            color={SKY}
          />
        ))}
        <Line x={LEFT} y={392} w={RIGHT - LEFT} color={SKY} />
        {JOURNEY.map((step, i) => {
          const x = LEFT + i * STEP_W;
          return (
            <div key={step.n}>
              <Shot
                src={step.src}
                x={x + 10}
                y={TOP + 10}
                w={STEP_W - 20}
                h={392 - TOP - 20}
                position={step.position}
              />
              <At x={x + 14} y={404} w={STEP_W - 28}>
                <p
                  style={{
                    fontFamily: NARROW,
                    fontSize: pt(20),
                    lineHeight: 1,
                    color: SKY,
                    margin: 0,
                  }}
                >
                  {step.n}
                </p>
                <h3 style={{ ...HEADING, fontSize: pt(12), marginTop: pt(8) }}>
                  {step.title}
                </h3>
                <p style={{ ...BODY, fontSize: pt(9.5), marginTop: pt(5) }}>
                  {step.text}
                </p>
              </At>
            </div>
          );
        })}
      </Page>

      {/* 04 — managing. */}
      <Page title="04. Gérer">
        <Line x={301} y={TOP} h={FOOT - TOP} color={SKY} />
        <Line x={543} y={TOP} h={FOOT - TOP} color={SKY} />
        <Column
          x={LEFT}
          w={244}
          heading="Un Studio sur mesure"
          items={[
            "Un back-office Sanity où chaque champ porte les mots de Moment, avec un guide intégré.",
            "Textes, photos, réalisations, actualités, FAQ, horaires, bandeau d'annonce.",
          ]}
        />
        <Column
          x={301}
          w={242}
          heading="Le catalogue"
          items={[
            "Produits, prix et stocks dans Shopify, l'outil de référence du commerce en ligne.",
            "Traduits en néerlandais et en anglais, fiche par fiche.",
          ]}
        />
        <Column
          x={543}
          w={242}
          heading="En direct"
          items={[
            "Une modification est en ligne en quelques secondes, sans rien republier.",
            "Les demandes de devis, de réservation et de partenariat arrivent directement dans leur boîte mail.",
          ]}
        />
      </Page>

      {/* 05 — under the hood. */}
      <Page title="05. Sous le capot">
        <Line x={301} y={TOP} h={FOOT - TOP} color={SKY} />
        <Line x={543} y={TOP} h={FOOT - TOP} color={SKY} />
        <Column
          x={LEFT}
          w={244}
          heading="Rapide"
          items={[
            "Shopify en headless : le site est le nôtre, Shopify ne gère que le paiement et les commandes.",
            "Next.js et React : pages préparées d’avance, servies instantanément.",
            "Images optimisées à la volée pour chaque écran.",
          ]}
        />
        <Column
          x={301}
          w={242}
          heading="Trouvé"
          items={[
            "Titres et descriptions par langue, données structurées pour Google.",
            "Cookies et mesure d'audience seulement après consentement.",
          ]}
        />
        <Column
          x={543}
          w={242}
          heading="Tenu"
          items={[
            "Contrôles automatiques à chaque version : traductions, typographie, code.",
            "Accessible : clavier, lecteurs d'écran, mouvement réduit respecté.",
          ]}
        />
      </Page>

      {/* 06 — against a Shopify store and a WordPress, as a ruled table. */}
      <Page title="06. Au-delà d'une boutique Shopify">
        {COMPARE.map((_, i) => (
          <Line
            key={i}
            x={LEFT}
            y={TOP + 40 + i * ROW}
            w={RIGHT - LEFT}
            color={SKY}
          />
        ))}
        <Line x={200} y={TOP} h={FOOT - TOP} color={SKY} />
        <Line x={492} y={TOP} h={FOOT - TOP} color={SKY} />
        <At x={214} y={TOP + 14} w={260}>
          <span style={{ ...HEADING, fontSize: pt(12) }}>
            Boutique Shopify + WordPress
          </span>
        </At>
        <At x={506} y={TOP + 14} w={260}>
          <span style={{ ...HEADING, fontSize: pt(12) }}>
            Moment, sur mesure
          </span>
        </At>
        {COMPARE.map(([k, wp, m], i) => {
          const y = TOP + 40 + i * ROW;
          return (
            <div key={k}>
              <At x={93} y={y + 14} w={100}>
                <span style={{ ...HEADING, fontSize: pt(12) }}>{k}</span>
              </At>
              <At x={214} y={y + 14} w={260}>
                <p style={BODY}>{wp}</p>
              </At>
              <At
                x={493}
                y={y + 1}
                w={291}
                h={ROW - 1}
                style={{ background: SKY }}
              >
                <p style={{ ...BODY, padding: `${pt(12)} ${pt(13)}` }}>{m}</p>
              </At>
            </div>
          );
        })}
      </Page>

      {/* 07 — from the guidelines to the site: the agency's pages and
          the site's, side by side. */}
      <Page title="07. De la charte au site">
        <Line x={421} y={TOP} h={FOOT - TOP} color={SKY} />
        <Line x={LEFT} y={297} w={RIGHT - LEFT} color={SKY} />
        {PAIRS.map((pair, row) =>
          (["charte", "site"] as const).map((side, col) => {
            const x = col === 0 ? LEFT : 421;
            const y = row === 0 ? TOP : 297;
            return (
              <div key={`${row}-${side}`}>
                <Shot
                  src={pair[side]}
                  x={x + 10}
                  y={y + 26}
                  w={354}
                  h={212 - 36}
                  position={pair.position[col]}
                />
                <At x={x + 10} y={y + 9} w={300}>
                  <span
                    style={{
                      fontFamily: MEDIUM,
                      fontSize: pt(8),
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {col === 0
                      ? `Charte · ${pair.label}`
                      : `Site · ${pair.site_label}`}
                  </span>
                </At>
              </div>
            );
          }),
        )}
      </Page>

      {/* 08 — on a phone: the text on the left, three screens. */}
      <Page title="08. Sur mobile">
        <Line x={236} y={TOP} h={FOOT - TOP} color={SKY} />
        <At x={93} y={113} w={128}>
          <h3 style={HEADING}>Pensé pour le téléphone</h3>
          <div style={{ marginTop: pt(26), display: "grid", gap: pt(12) }}>
            <p style={BODY}>
              La plupart des commandes se passent sur un téléphone. La grille
              passe de 16 colonnes à 4, sans perdre sa structure.
            </p>
            <p style={BODY}>
              Le menu, le panier et le calendrier sont dessinés pour le pouce,
              pas réduits depuis l’ordinateur.
            </p>
          </div>
        </At>
        {PHONES.map((src, i) => (
          <Shot
            key={src}
            src={src}
            x={262 + i * 176}
            y={TOP + 14}
            w={160}
            h={346}
            position="center top"
          />
        ))}
      </Page>

      {/* For you: what the agency does, and how to reach it. */}
      <Page title="Et pour vous ?">
        <Line x={301} y={TOP} h={392 - TOP} color={SKY} />
        <Line x={543} y={TOP} h={392 - TOP} color={SKY} />
        <Line x={LEFT} y={392} w={RIGHT - LEFT} color={SKY} />
        <Column
          x={LEFT}
          w={244}
          heading="Identité visuelle"
          items={[
            "La marque, sa grille, ses couleurs et sa typographie, comme pour Moment.",
          ]}
        />
        <Column
          x={301}
          w={242}
          heading="Site sur mesure"
          items={[
            "Dessiné sur votre identité, codé pour votre métier, sans thème ni extension payante.",
          ]}
        />
        <Column
          x={543}
          w={242}
          heading="Shopify headless"
          items={[
            "La boutique que vous gérez dans Shopify, avec un site qui va bien au-delà d’un thème.",
          ]}
        />
        <At x={93} y={412} w={420}>
          <p
            style={{
              fontFamily: NARROW,
              fontSize: pt(22),
              lineHeight: 1,
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            Parlons de votre projet
          </p>
          <p style={{ ...BODY, marginTop: pt(12) }}>
            hello@rondcarrestudio.com
          </p>
          <p style={BODY}>
            <a href="https://rondcarre.com" style={{ color: "inherit" }}>
              rondcarre.com
            </a>
          </p>
        </At>
        <At x={697} y={404} w={74} h={74}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
          <img
            src="/images/presentation/qr-rondcarre.svg"
            alt="rondcarre.com"
            style={{ width: "100%", height: "100%" }}
          />
        </At>
      </Page>

      {/* The end, as the guidelines': sky, the signature. */}
      <Page sky>
        <At x={321} y={430} w={200} style={{ textAlign: "center" }}>
          <p style={{ ...BODY, fontFamily: MEDIUM, fontSize: pt(11) }}>
            Made with love by
          </p>
          {/* The agency's own logotype (its site's SVG), as on the
              guidelines' last page. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
          <img
            src="/brand/rond-carre-studio.svg"
            alt="Rond Carré Studio"
            style={{
              width: pt(42),
              margin: `${pt(10)} auto 0`,
              display: "block",
            }}
          />
        </At>
      </Page>
    </div>
  );
}
