import type { Metadata } from "next";
import Image from "next/image";
import { CircleUserRound, Handbag } from "lucide-react";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";

/**
 * Test bench: the desktop navbar with each link on its own cells (30
 * November 2026, the designer's idea — "each link on its cell, the hover
 * fills that cell blue").
 *
 * Two cells a link (one leaves ~48px of text room at 1440px, and
 * "Collaborations" is ~116px at 12px), so the bar is split evenly round the
 * logo, which keeps cells 8–9, the page's centre line:
 *
 *   1–2 Nos produits · 3–4 Collaborations · 5–6 Événements · 7 empty
 *   8–9 logo
 *   10–11 Comptoir café · 12–13 À propos · 14–15 Où nous trouver · 16 icons
 *
 * That is version A: the three icons share cell 16, cramped at 1440px.
 * Version B moves "Où nous trouver" into the À propos menu, which frees a
 * cell per icon (account 14, language 15, cart 16), each with its own hover.
 * Version C is symmetric round the logo — see VERSION_C.
 * The type stays at 12px, today's size: every label fits its two cells in
 * all three languages from 1440px up (checked 30 November 2026). The letter
 * in the left margin names the version. A static mock: the links go to
 * their pages, the menus and icons do nothing. Best seen at 1440px, the
 * narrowest width the full bar shows at. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — nav",
  robots: { index: false, follow: false },
};

const SIZE = 12;

type Slot =
  | {
      kind: "link";
      key: "shop" | "collaborations" | "events" | "coffee" | "about" | "findUs";
      href: string;
      from: number;
      /** Opens the sketched Événements menu on hover (version D). */
      menu?: boolean;
    }
  | { kind: "empty"; from: number }
  | { kind: "logo"; from: number; span?: number }
  | { kind: "icons"; from: number; span?: number }
  | { kind: "icon"; icon: "account" | "lang" | "cart"; from: number };

/** `from` is the first cell (1–16); links and the logo take two. */
const VERSION_A: Slot[] = [
  { kind: "link", key: "shop", href: routes.shop, from: 1 },
  { kind: "link", key: "collaborations", href: routes.collaborations, from: 3 },
  { kind: "link", key: "events", href: routes.events, from: 5 },
  { kind: "empty", from: 7 },
  { kind: "logo", from: 8 },
  { kind: "link", key: "coffee", href: routes.coffee, from: 10 },
  { kind: "link", key: "about", href: routes.about, from: 12 },
  { kind: "link", key: "findUs", href: routes.findUs, from: 14 },
  { kind: "icons", from: 16 },
];

/** A's first seven slots (to À propos), then one cell per icon. */
const VERSION_B: Slot[] = [
  ...VERSION_A.slice(0, 7),
  { kind: "icon", icon: "account", from: 14 },
  { kind: "icon", icon: "lang", from: 15 },
  { kind: "icon", icon: "cart", from: 16 },
];

/**
 * Symmetric round the logo (the designer, 30 November 2026: A and B read
 * lopsided): three two-cell blocks a side, the logo across the four middle
 * cells (7–10, no rule inside: the cell either side of it is its own room),
 * the icons sharing the last block (15–16). "Où nous trouver" goes under
 * À propos, as in B.
 */
const VERSION_C: Slot[] = [
  ...VERSION_A.slice(0, 3),
  { kind: "logo", from: 7, span: 4 },
  { kind: "link", key: "coffee", href: routes.coffee, from: 11 },
  { kind: "link", key: "about", href: routes.about, from: 13 },
  { kind: "icons", from: 15, span: 2 },
];

/**
 * C's symmetry with "Où nous trouver" back in the bar (the designer, 30
 * November 2026: more points of sale are coming, so it has to stay): the
 * Comptoir café goes under Événements — it is an event service, booked on a
 * quote like the catering — and Événements opens a menu on hover, as Nos
 * produits and À propos do. Sketched here as two cells under it.
 */
const VERSION_D: Slot[] = [
  ...VERSION_A.slice(0, 2),
  { kind: "link", key: "events", href: routes.events, from: 5, menu: true },
  { kind: "logo", from: 7, span: 4 },
  { kind: "link", key: "about", href: routes.about, from: 11 },
  { kind: "link", key: "findUs", href: routes.findUs, from: 13 },
  { kind: "icons", from: 15, span: 2 },
];

/** What the sketched Événements menu lists, under cells 5–6. */
const EVENTS_MENU = [
  { key: "events" as const, href: routes.events },
  { key: "coffee" as const, href: routes.coffee },
];

const VERSIONS = [
  { name: "A", slots: VERSION_A },
  { name: "B", slots: VERSION_B },
  { name: "C", slots: VERSION_C },
  { name: "D", slots: VERSION_D },
];

const span = (slot: Slot) =>
  slot.kind === "link"
    ? 2
    : slot.kind === "logo"
      ? (slot.span ?? 2)
      : slot.kind === "icons"
        ? (slot.span ?? 1)
        : 1;

export default async function NavBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const dict = await getDictionary(locale);

  return (
    <div className="v2 flex flex-col gap-[12svh] pt-[22svh] pb-[20svh]">
      {VERSIONS.map(({ name, slots }) => (
        <div key={name} className="group/bar relative">
          <div className="grid h-(--grid-band) grid-cols-(--s-grid-columns) border-y border-sky bg-cream">
            <span className="text-label col-start-1 flex items-center justify-center opacity-50">
              {name}
            </span>
            {slots.map((slot) => {
              // Grid column n + 1 is cell n (column 1 is the left margin).
              const gridColumn = `${slot.from + 1} / span ${span(slot)}`;
              const cell = "h-full border-l border-sky last:border-r";

              if (slot.kind === "link") {
                return (
                  <Link
                    key={slot.from}
                    href={slot.href}
                    data-menu={slot.menu ? "" : undefined}
                    style={{ gridColumn, fontSize: `${SIZE}px` }}
                    className={`${cell} font-owners-medium flex items-center px-(--v2-pad) tracking-wide whitespace-nowrap uppercase transition-colors duration-500 hover:bg-sky`}
                  >
                    {dict.nav[slot.key]}
                  </Link>
                );
              }
              if (slot.kind === "logo") {
                return (
                  <Link
                    key={slot.from}
                    href={routes.home}
                    aria-label={dict.nav.home}
                    style={{ gridColumn }}
                    // The rule on its left would push the logo a line's width
                    // off centre; the same width on its right puts it back on
                    // the page's centre line.
                    className={`${cell} flex items-center justify-center pr-(--grid-line)`}
                  >
                    <Image
                      src="/brand/Moment-Logotype.svg"
                      alt=""
                      width={150}
                      height={23}
                      unoptimized
                      // The logotype file is cream; the bar darkens it.
                      className="brightness-0"
                      style={{ width: "var(--nav-logo)", height: "auto" }}
                    />
                  </Link>
                );
              }
              if (slot.kind === "icons") {
                return (
                  <div
                    key={slot.from}
                    style={{ gridColumn, fontSize: `${SIZE}px` }}
                    className={`${cell} font-owners-medium flex items-center justify-between px-(--v2-pad) uppercase`}
                  >
                    <CircleUserRound
                      style={{
                        width: "var(--nav-icon)",
                        height: "var(--nav-icon)",
                      }}
                      strokeWidth={2}
                    />
                    <span>{locale}</span>
                    <Handbag
                      style={{
                        width: "var(--nav-icon)",
                        height: "var(--nav-icon)",
                      }}
                      strokeWidth={2}
                    />
                  </div>
                );
              }
              if (slot.kind === "icon") {
                const iconStyle = {
                  width: "var(--nav-icon)",
                  height: "var(--nav-icon)",
                };
                return (
                  <div
                    key={slot.from}
                    style={{ gridColumn, fontSize: `${SIZE}px` }}
                    className={`${cell} font-owners-medium flex cursor-pointer items-center justify-center uppercase transition-colors duration-500 hover:bg-sky`}
                  >
                    {slot.icon === "account" && (
                      <CircleUserRound style={iconStyle} strokeWidth={2} />
                    )}
                    {slot.icon === "lang" && <span>{locale}</span>}
                    {slot.icon === "cart" && (
                      <Handbag style={iconStyle} strokeWidth={2} />
                    )}
                  </div>
                );
              }
              return (
                <span key={slot.from} style={{ gridColumn }} className={cell} />
              );
            })}
          </div>
          {/* The sketched Événements menu: shown while the pointer is on
              Événements or on the menu itself. */}
          {slots.some((slot) => slot.kind === "link" && slot.menu) && (
            <div className="absolute inset-x-0 top-full z-10 hidden grid-cols-(--s-grid-columns) group-has-[[data-menu]:hover]/bar:grid hover:grid">
              {EVENTS_MENU.map((item, index) => (
                <Link
                  key={item.key}
                  href={item.href}
                  style={{
                    gridColumn: "6 / span 2",
                    gridRow: index + 1,
                    fontSize: `${SIZE}px`,
                  }}
                  className="font-owners-medium flex h-(--grid-band) items-center border-x border-b border-sky bg-cream px-(--v2-pad) tracking-wide whitespace-nowrap uppercase transition-colors duration-500 hover:bg-sky"
                >
                  {dict.nav[item.key]}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
