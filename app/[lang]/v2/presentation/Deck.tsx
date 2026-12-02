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
/** One device pixel, every line alike (2 December 2026: at a scaled width
    some read thicker than others, straddling two pixels). */
const LINE = "1px";
/** A line's position, snapped to whole pixels for the same reason. */
const snap = (v: string) => `round(${v}, 1px)`;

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
        left: snap(px(x)),
        top: snap(py(y)),
        width: w === undefined ? LINE : snap(px(w)),
        height: h === undefined ? LINE : snap(py(h)),
        background: color,
      }}
    />
  );
}

/*
 * The deck's one grid (2 December 2026, the designer: every page on the
 * same grid, as the guidelines and the site): 8 columns by 4 rows inside
 * the frame, drawn as sky hairlines on every page; pictures and text sit
 * in whole cells, a padding in from the lines.
 */
const COLS = 8;
const ROWS = 4;
const CW = (RIGHT - LEFT) / COLS;
const RH = (FOOT - TOP) / ROWS;
const PAD = 10;

/** A rectangle of whole cells: column c, row r, cw columns, rh rows. */
function cell(c: number, r: number, cw = 1, rh = 1) {
  return { x: LEFT + c * CW, y: TOP + r * RH, w: cw * CW, h: rh * RH };
}
/** The same, inset by the padding: where a picture goes. */
function inset(c: number, r: number, cw = 1, rh = 1) {
  const b = cell(c, r, cw, rh);
  return { x: b.x + PAD, y: b.y + PAD, w: b.w - 2 * PAD, h: b.h - 2 * PAD };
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

/** One page: the frame and its grid, the title, the number, the monogram. */
function Page({
  title,
  n,
  sky = false,
  grid = true,
  children,
}: {
  title?: string;
  /** The page's number at its foot. */
  n?: number;
  sky?: boolean;
  /** The cells' lines; off where a page draws its own (the table). */
  grid?: boolean;
  children: ReactNode;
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
            "--deck-bg": sky ? SKY : CREAM,
            color: sky ? CREAM : "#000",
          } as CSSProperties
        }
      >
        {/* The frame, edge to edge. */}
        <Line x={LEFT} y={0} h={H} color={line} />
        <Line x={RIGHT} y={0} h={H} color={line} />
        <Line x={0} y={TOP} w={W} color={line} />
        <Line x={0} y={FOOT} w={W} color={line} />
        {grid && (
          <>
            {Array.from({ length: COLS - 1 }, (_, i) => (
              <Line
                key={`c${i}`}
                x={LEFT + (i + 1) * CW}
                y={TOP}
                h={FOOT - TOP}
                color={line}
              />
            ))}
            {Array.from({ length: ROWS - 1 }, (_, i) => (
              <Line
                key={`r${i}`}
                x={LEFT}
                y={TOP + (i + 1) * RH}
                w={RIGHT - LEFT}
                color={line}
              />
            ))}
          </>
        )}
        {title && (
          <h2
            style={{
              position: "absolute",
              left: px(LEFT + PAD + 4),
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
        {n !== undefined && (
          <p
            style={{
              position: "absolute",
              left: px(LEFT + PAD + 4),
              top: py(544),
              fontFamily: MEDIUM,
              fontSize: pt(9),
              lineHeight: 1,
              letterSpacing: "0.04em",
              margin: 0,
            }}
          >
            {String(n).padStart(2, "0")} / 10
          </p>
        )}
        {!sky && <Monogram color="#000" />}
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
  children?: ReactNode;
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

/**
 * A hole in the grid (as the site's `data-grid-hole`): the page's own colour
 * over a rectangle of cells, so no rule runs through what sits there.
 */
function Hole({
  c,
  r,
  cw = 1,
  rh = 1,
}: {
  c: number;
  r: number;
  cw?: number;
  rh?: number;
}) {
  const b = cell(c, r, cw, rh);
  // Inside the outer lines: they stay, only the inner ones are covered.
  return (
    <At
      x={b.x + 1}
      y={b.y + 1}
      w={b.w - 2}
      h={b.h - 2}
      style={{ background: "var(--deck-bg)" }}
    />
  );
}

/** Text in a rectangle of cells, a padding in from its lines. */
function Text({
  c,
  r,
  cw = 1,
  rh = 1,
  children,
  style,
}: {
  c: number;
  r: number;
  cw?: number;
  rh?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const b = inset(c, r, cw, rh);
  return (
    <>
      <Hole c={c} r={r} cw={cw} rh={rh} />
      <At x={b.x + 4} y={b.y + 2} w={b.w - 8} h={b.h - 4} style={style}>
        {children}
      </At>
    </>
  );
}

const LABEL: CSSProperties = {
  fontFamily: MEDIUM,
  fontSize: pt(8),
  lineHeight: 1.2,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  margin: 0,
};
const HEADING: CSSProperties = {
  fontFamily: MEDIUM,
  fontSize: pt(16),
  lineHeight: 1.15,
  margin: 0,
};
const BODY: CSSProperties = {
  fontFamily: LIGHT,
  fontSize: pt(11),
  lineHeight: 1.25,
  margin: 0,
};
const NUMBER: CSSProperties = {
  fontFamily: NARROW,
  fontSize: pt(20),
  lineHeight: 1,
  color: SKY,
  margin: 0,
};

/** A picture in a rectangle of cells, inset by the padding. */
function Shot({
  src,
  c,
  r,
  cw = 1,
  rh = 1,
  position = "center",
  label,
}: {
  src: string;
  c: number;
  r: number;
  cw?: number;
  rh?: number;
  position?: string;
  /** A caption in a strip above the picture, inside its cells. */
  label?: string;
}) {
  const box = inset(c, r, cw, rh);
  const top = label ? 18 : 0;
  const b = { ...box, y: box.y + top, h: box.h - top };
  return (
    <>
      <Hole c={c} r={r} cw={cw} rh={rh} />
      {label && (
        <At x={box.x} y={box.y} w={box.w}>
          <p style={LABEL}>{label}</p>
        </At>
      )}
      <At x={b.x} y={b.y} w={b.w} h={b.h} style={{ overflow: "hidden" }}>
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
    </>
  );
}

/** Ordering, as a customer goes: four screens, two columns each. */
const JOURNEY = [
  {
    n: "01",
    title: "Choisir son moment",
    text: "Brunch, lunch ou pause, et les régimes : végan, végétarien, sans gluten.",
    src: "/images/presentation/j1-shop.jpg",
    position: "center top",
  },
  {
    n: "02",
    title: "Le produit",
    text: "Ingrédients, allergènes, nombre de pièces minimum.",
    src: "/images/presentation/j2-product.jpg",
    position: "60% top",
  },
  {
    n: "03",
    title: "Le jour et l’heure",
    text: "Un calendrier : les jours ouverts, puis un créneau de livraison ou de retrait.",
    src: "/images/presentation/j3-date.jpg",
    position: "15% 20%",
  },
  {
    n: "04",
    title: "Le panier",
    text: "Les frais de livraison selon l’adresse, puis le paiement.",
    src: "/images/presentation/j4-cart.jpg",
    position: "right top",
  },
];

/** What Moment manages on its own, one row each. */
const MANAGE = [
  {
    title: "Les textes et les photos",
    text: "Dans un espace fait pour eux, le Studio : chaque champ porte leurs mots, avec un guide intégré.",
  },
  {
    title: "Les produits",
    text: "Prix, photos et disponibilités dans Shopify, l’outil qu’ils connaissent, traduits fiche par fiche.",
  },
  {
    title: "En direct",
    text: "Une modification est en ligne en quelques secondes ; les demandes de devis arrivent dans leur boîte mail.",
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

/* Against a classic Shopify theme, in everyday words (2 December 2026,
   agreed with the designer). */
const COMPARE = [
  [
    "Le design",
    "Un modèle, partagé par des milliers de boutiques",
    "Dessiné sur la charte de Moment, la grille et le papier de soie",
  ],
  [
    "Choisir le jour et l’heure",
    "Une extension payante, ajoutée à part",
    "Intégré : calendrier, créneaux, livraison ou retrait",
  ],
  [
    "La zone de livraison",
    "Un tarif par pays ou par code postal",
    "Calculée sur l’adresse : frais et minimum selon la distance",
  ],
  [
    "Les textes et les photos",
    "Dans Shopify, mêlés aux produits",
    "Dans un espace à part (le Studio), en trois langues",
  ],
  [
    "Les événements et le comptoir café",
    "Des pages sans formulaire adapté",
    "Des pages et des demandes de devis pensées pour chaque service",
  ],
];
/** The table: a header band, then its rows, filling the frame. */
const HEAD_H = 46;
const ROW_H = (FOOT - TOP - HEAD_H) / COMPARE.length;

const SERVICES = [
  {
    title: "Identité visuelle",
    text: "La marque, sa grille, ses couleurs et sa typographie, comme pour Moment.",
  },
  {
    title: "Site sur mesure",
    text: "Dessiné sur votre identité, codé pour votre métier, sans thème ni extension payante.",
  },
  {
    title: "Shopify headless",
    text: "La boutique que vous gérez dans Shopify, avec un site qui va bien au-delà d’un thème.",
  },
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

  const qr = inset(6, 2, 2, 2);
  const qrSide = Math.min(qr.w, qr.h) - 20;

  return (
    <div ref={ref} data-deck>
      {/* Cover: sky, the frame only (2 December 2026, the designer: the
          grid read busier than the cover before it). */}
      <Page sky grid={false}>
        <Text c={0} r={0} cw={5} rh={2}>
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
          <p style={{ ...LABEL, fontSize: pt(10), marginTop: pt(14) }}>
            Moment · Rond Carré Studio · 2026
          </p>
        </Text>
        <Text
          c={5}
          r={3}
          cw={3}
          style={{ display: "flex", alignItems: "center" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
          <img
            src="/brand/Moment-Logotype.svg"
            alt="( moment )"
            style={{ width: "100%" }}
          />
        </Text>
      </Page>

      {/* 01 — the project: the brief beside a Moment photo. */}
      <Page title="01. Le projet" n={2} grid={false}>
        <Text c={0} r={0} cw={3} rh={4}>
          <p style={LABEL}>Moment, traiteur à Bruxelles</p>
          <h3 style={{ ...HEADING, marginTop: pt(14) }}>
            Un e-commerce entièrement sur mesure
          </h3>
          <div style={{ marginTop: pt(18), display: "grid", gap: pt(10) }}>
            <p style={BODY}>
              Brunch, lunch, catering et comptoir café. Les clients commandent
              en ligne, choisissent leur jour, leur créneau et la livraison, en
              trois langues.
            </p>
            <p style={BODY}>
              Rien n’est emprunté à un thème : le site suit la grille de la
              charte, une grille qui est aussi un calendrier, du logo jusqu’au
              panier.
            </p>
          </div>
        </Text>
        <Shot src="/images/moment-salads-crate.jpg" c={4} r={0} cw={4} rh={4} />
      </Page>

      {/* 02 — the site: the home, large. */}
      <Page title="02. Le site" n={3}>
        <Shot
          src="/images/presentation/home.jpg"
          c={0}
          r={0}
          cw={8}
          rh={4}
          position="center top"
        />
      </Page>

      {/* 03 — ordering: four screens on three rows, the steps under them. */}
      <Page title="03. Commander" n={4}>
        {JOURNEY.map((step, i) => (
          <div key={step.n}>
            <Shot
              src={step.src}
              c={i * 2}
              r={0}
              cw={2}
              rh={3}
              position={step.position}
            />
            <Text c={i * 2} r={3} cw={2}>
              <p style={NUMBER}>{step.n}</p>
              <h3 style={{ ...HEADING, fontSize: pt(11), marginTop: pt(6) }}>
                {step.title}
              </h3>
              <p style={{ ...BODY, fontSize: pt(9), marginTop: pt(4) }}>
                {step.text}
              </p>
            </Text>
          </div>
        ))}
      </Page>

      {/* 04 — managing: three rows of words, a photo beside them. */}
      <Page title="04. Gérer" n={5}>
        <Text c={0} r={0} cw={6}>
          <h3 style={HEADING}>Ce que Moment gère seul</h3>
        </Text>
        {MANAGE.map((item, i) => (
          <div key={item.title}>
            <Text c={0} r={i + 1} cw={2}>
              <p style={NUMBER}>{String(i + 1).padStart(2, "0")}</p>
              <h3 style={{ ...HEADING, fontSize: pt(12), marginTop: pt(6) }}>
                {item.title}
              </h3>
            </Text>
            <Text c={2} r={i + 1} cw={4}>
              <p style={BODY}>{item.text}</p>
            </Text>
          </div>
        ))}
        <Shot src="/images/moment-sweet-pots.jpg" c={6} r={0} cw={2} rh={4} />
      </Page>

      {/* 05 — against a classic Shopify theme: a ruled table, a line above
          every row; the site's column marked in sky at its head. */}
      <Page title="05. Au-delà d’une boutique Shopify" n={6} grid={false}>
        <Line x={LEFT + 2 * CW} y={TOP} h={FOOT - TOP} color={SKY} />
        <Line x={LEFT + 5 * CW} y={TOP} h={FOOT - TOP} color={SKY} />
        <At
          x={LEFT + 5 * CW + 1}
          y={TOP + 1}
          w={3 * CW - 1}
          h={HEAD_H - 1}
          style={{ background: SKY }}
        />
        <At x={LEFT + 2 * CW + PAD + 4} y={TOP + 17} w={3 * CW - 28}>
          <p style={LABEL}>Thème Shopify classique</p>
        </At>
        <At x={LEFT + 5 * CW + PAD + 4} y={TOP + 17} w={3 * CW - 28}>
          <p style={LABEL}>Le site Moment</p>
        </At>
        {COMPARE.map(([k, theme, moment], i) => {
          const y = TOP + HEAD_H + i * ROW_H;
          return (
            <div key={k}>
              <Line x={LEFT} y={y} w={RIGHT - LEFT} color={SKY} />
              <At x={LEFT + PAD + 4} y={y + 14} w={2 * CW - 28}>
                <h3 style={{ ...HEADING, fontSize: pt(11) }}>{k}</h3>
              </At>
              <At x={LEFT + 2 * CW + PAD + 4} y={y + 14} w={3 * CW - 28}>
                <p style={BODY}>{theme}</p>
              </At>
              <At x={LEFT + 5 * CW + PAD + 4} y={y + 14} w={3 * CW - 28}>
                <p style={{ ...BODY, fontFamily: MEDIUM, fontSize: pt(10.5) }}>
                  {moment}
                </p>
              </At>
            </div>
          );
        })}
      </Page>

      {/* 06 — from the guidelines to the site, side by side. */}
      <Page title="06. De la charte au site" n={7}>
        {PAIRS.map((pair, row) =>
          (["charte", "site"] as const).map((side, col) => (
            <div key={`${row}-${side}`}>
              <Shot
                src={pair[side]}
                c={col * 4}
                r={row * 2}
                cw={4}
                rh={2}
                position={pair.position[col]}
                label={
                  col === 0
                    ? `Charte · ${pair.label}`
                    : `Site · ${pair.site_label}`
                }
              />
            </div>
          )),
        )}
      </Page>

      {/* 07 — on a phone: the words in two columns, three screens. */}
      <Page title="07. Sur mobile" n={8}>
        <Text c={0} r={0} cw={2} rh={4}>
          <h3 style={HEADING}>Pensé pour le téléphone</h3>
          <div style={{ marginTop: pt(18), display: "grid", gap: pt(10) }}>
            <p style={BODY}>
              La plupart des commandes se passent sur un téléphone. La grille
              passe de 16 colonnes à 4 sans perdre sa structure.
            </p>
            <p style={BODY}>
              Le menu, le panier et le calendrier sont dessinés pour le pouce.
            </p>
          </div>
        </Text>
        {/* The whole screen, never cropped (2 December 2026: cropped to
            the cells, the screens lost their edges), framed as a phone. */}
        {PHONES.map((src, i) => {
          const b = inset(2 + i * 2, 0, 2, 4);
          // A phone's screen, 390 × 844, fitted in the cells.
          const w = Math.min(b.w, (b.h * 390) / 844);
          const h = (w * 844) / 390;
          return (
            <div key={src}>
              <Hole c={2 + i * 2} r={0} cw={2} rh={4} />
              <At
                x={b.x + (b.w - w) / 2}
                y={b.y + (b.h - h) / 2}
                w={w}
                h={h}
                style={{
                  overflow: "hidden",
                  outline: `${LINE} solid #000`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a test deck */}
                <img
                  src={src}
                  alt=""
                  style={{ width: "100%", height: "100%", display: "block" }}
                />
              </At>
            </div>
          );
        })}
      </Page>

      {/* For you: the agency's services, how to reach it, the QR code to
          rondcarre.com (its site; the email is on its old domain). */}
      <Page title="Et pour vous ?" n={9}>
        {SERVICES.map((service, i) => (
          <Text key={service.title} c={i * 2} r={0} cw={2} rh={2}>
            <p style={NUMBER}>{String(i + 1).padStart(2, "0")}</p>
            <h3 style={{ ...HEADING, fontSize: pt(13), marginTop: pt(8) }}>
              {service.title}
            </h3>
            <p style={{ ...BODY, marginTop: pt(8) }}>{service.text}</p>
          </Text>
        ))}
        <Text c={0} r={2} cw={6} rh={2}>
          <p
            style={{
              fontFamily: NARROW,
              fontSize: pt(32),
              lineHeight: 1,
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            Parlons de votre projet
          </p>
          <p style={{ ...BODY, marginTop: pt(16) }}>
            hello@rondcarrestudio.com
          </p>
          <p style={BODY}>
            <a href="https://rondcarre.com" style={{ color: "inherit" }}>
              rondcarre.com
            </a>
          </p>
        </Text>
        <Hole c={6} r={2} cw={2} rh={2} />
        <At
          x={qr.x + (qr.w - qrSide) / 2}
          y={qr.y + (qr.h - qrSide) / 2}
          w={qrSide}
          h={qrSide}
        >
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
