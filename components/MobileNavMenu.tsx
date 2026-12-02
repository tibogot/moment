"use client";

import Image from "next/image";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Handbag } from "lucide-react";
import { finishIfReducedMotion, gsap } from "@/lib/gsap";
import { GridLines } from "@/components/GridLines";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import {
  getCartSnapshot,
  getServerCartSnapshot,
  subscribeCartCount,
} from "@/lib/cart-store";
import { eventsNav, mainNav, routes, type NavMenuKey } from "@/lib/routes";
import { useAboutNav } from "@/components/AboutNavProvider";
import { useDictionary } from "@/components/LocaleProvider";
import { interpolate } from "@/lib/i18n/dictionaries";
import type { ShopifyCollection } from "@/lib/shopify/queries";
import { formatOpeningHours, type SiteDetails } from "@/lib/site";
import menuPhoto from "@/public/images/moment-table.jpg";
import { resolveFamilies } from "@/lib/shopify/nav-groups";
import { useSiteDetails } from "@/components/SiteDetailsProvider";
import { blurFocusWithin } from "@/lib/overlayFocus";
import { useOverlayScrollLock } from "@/lib/hooks/useOverlayScrollLock";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";

/**
 * The accounts the owners have given us, and only those. An
 * account with no address is dropped rather than linked to "#": a social icon
 * that goes nowhere costs more trust than a missing one.
 */
function socialLinksFor(details: SiteDetails) {
  return [
    {
      label: "Facebook",
      href: details.social.facebook,
      icon: "/brand/facebook.svg",
      width: 20,
      height: 20,
    },
    {
      label: "Instagram",
      href: details.social.instagram,
      icon: "/brand/instagram.svg",
      width: 20,
      height: 20,
    },
  ].filter((link) => Boolean(link.href));
}

type MobileNavMenuProps = {
  open: boolean;
  onClose: () => void;
  collections?: ShopifyCollection[];
};

const ANIM_DURATION = 0.75;
const OPEN_EASE = "power3.out";
const CLOSE_EASE = "power3.inOut";

/*
 * The hover fade sits on this inner span rather than on the `[data-menu-item]`
 * element itself, and that placement is load-bearing. GSAP writes opacity to
 * the item as an inline style; a `transition-opacity` on that same element
 * turns every write into a 150ms CSS tween, including the instantaneous reset
 * back to 0 at the start of the reveal. The links were fading *out* over the
 * panel's first frames before staggering back in — the flicker on open.
 * `group-hover` keeps the whole padded row as the hover target.
 */
/* A section heading's size (1 December 2026): at the titles' size
   (text-headline, ~60px on a laptop under 1440) they still read too big; at
   10vw before that (30 November) only four of six fitted on the screen. */
const menuLabelClassName =
  "text-heading block transition-opacity group-hover:opacity-60";

/** The bar's own inset — a cell's padding in from the margin's line — so
    "Fermer", the logo and the bag sit where "Menu", the logo and the bag
    sit with the menu closed, and the links start where the bar's text
    does. */
const INSET = "px-[calc(var(--grid-margin)_+_var(--v2-pad))]";

/**
 * Stays mounted and slides in and out, so there is no open/closing state to
 * juggle — `open` alone drives the timeline.
 */
export function MobileNavMenu({
  open,
  onClose,
  collections = [],
}: MobileNavMenuProps) {
  const siteDetails = useSiteDetails();
  const socialLinks = socialLinksFor(siteDetails);
  const phone = siteDetails.contact.phone;
  // A trial (2 December 2026, /v2/menu-mobile only): under the links, the
  // atelier's address and hours with an order button, then a photo in the
  // space that was left empty. Everywhere else the menu is unchanged.
  const pathname = usePathname();
  const menuExtras = pathname?.endsWith("/v2/menu-mobile") ?? false;
  const hours = formatOpeningHours(siteDetails);
  const everyDay = siteDetails.hours.days.length === 7;
  const panelRef = useRef<HTMLDivElement>(null);
  const previousPathname = useRef(pathname);
  const hasOpenedRef = useRef(false);
  // Which nav section is expanded, if any. One at a time: two open accordions
  // in a full-height panel push the rest of the links off the screen.
  const [expandedMenu, setExpandedMenu] = useState<NavMenuKey | null>(null);
  const cart = useSyncExternalStore(
    subscribeCartCount,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const cartCount = cart?.totalQuantity ?? 0;

  const handleClose = useCallback(() => {
    blurFocusWithin(panelRef.current);
    setExpandedMenu(null);
    onClose();
  }, [onClose]);

  useOverlayScrollLock(open);
  useDialogFocus(panelRef, open);

  // Park off-screen + reveal after the CSS overlay guard. Same pattern as
  // SearchPanel / CartPanel so a refresh never flashes the links.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    gsap.set(panel, { yPercent: -100, visibility: "visible" });
    gsap.set(panel.querySelectorAll("[data-menu-item]"), {
      yPercent: 100,
      opacity: 0,
    });
  }, []);

  // Close once navigation has actually happened.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    handleClose();
  }, [pathname, handleClose]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    // First mount is already parked — don't tween closed from y=0 (that flash
    // is what you see on mobile refresh).
    if (!open && !hasOpenedRef.current) {
      gsap.set(panel, { yPercent: -100 });
      return;
    }

    const items = panel.querySelectorAll("[data-menu-item]");
    const tl = gsap.timeline({
      defaults: { overwrite: "auto" },
    });

    if (open) {
      hasOpenedRef.current = true;
      tl.to(panel, {
        yPercent: 0,
        duration: ANIM_DURATION,
        ease: OPEN_EASE,
      });
      tl.fromTo(
        items,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.04,
          ease: "power2.out",
        },
        "-=0.35",
      );
    } else {
      tl.to(panel, {
        yPercent: -100,
        duration: ANIM_DURATION,
        ease: CLOSE_EASE,
        onComplete: () => {
          setExpandedMenu(null);
          // Park the items again now that the panel is out of sight, so the
          // next open starts from the same state the first one did. Left at
          // opacity 1 they are on screen for the first frames of the reopen,
          // and the reveal reads as a flicker rather than an entrance.
          gsap.set(items, { yPercent: 100, opacity: 0 });
        },
      });
    }

    finishIfReducedMotion(tl);

    return () => {
      tl.kill();
    };
  }, [open]);

  const dict = useDictionary();
  const aboutNav = useAboutNav();

  // The same two panels the desktop nav opens, flattened to label + href.
  // Shop's children come from Shopify and About's are fixed, which is the only
  // reason they are built here rather than shared with the desktop menus.
  const menuChildren: Record<
    NavMenuKey,
    { href: string; label: string; indent?: boolean }[]
  > = {
    shop: [
      { href: routes.shop, label: dict.nav.all },
      // As on desktop: the owners' families with their sub-categories
      // (lib/shopify/nav-groups.ts). "Collections" left both menus on 27
      // November 2026, the moments on the 28th (see ShopNavMenu).
      ...resolveFamilies(collections).flatMap(({ collection, children }) => [
        { href: routes.collection(collection.handle), label: collection.title },
        ...children.map((child) => ({
          href: routes.collection(child.handle),
          label: child.title,
          indent: true,
        })),
      ]),
    ],
    about: aboutNav.map(({ key, href }) => ({
      href,
      label: dict.aboutNav[key],
    })),
    // The desktop bar's Événements menu (cell layout); the phone menu lists
    // Événements and the Comptoir café as links, so this one is never shown.
    events: eventsNav.map(({ key, href }) => ({
      href,
      label: dict.eventsNav[key],
    })),
  };

  return (
    <div
      ref={panelRef}
      data-overlay-panel
      className="fixed inset-0 z-50 bg-cream text-black nav:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.menu}
      aria-hidden={!open}
      inert={!open}
    >
      <GridLines lineClassName="bg-sky" />

      <div
        className="relative grid h-full"
        style={{ gridTemplateRows: "var(--grid-rows)" }}
      >
        <div>
          {/* The rule is the band's own border, not the wrapper's. On the
              wrapper it stacked under a nav already --grid-band tall and landed
              a line-width below the navbar's. */}
          <nav
            className={`relative grid min-h-(--grid-band) grid-cols-3 items-center border-b border-sky ${INSET}`}
          >
            <button
              type="button"
              onClick={handleClose}
              className="text-button justify-self-start transition-opacity hover:opacity-60"
            >
              {dict.common.close}
            </button>

            <Link
              href={routes.home}
              aria-label={dict.nav.home}
              className="flex justify-center justify-self-center"
              onClick={handleClose}
            >
              <span className="inline-flex" style={{ filter: "brightness(0)" }}>
                <Image
                  src="/brand/Moment-Logotype.svg"
                  alt="Moment"
                  translate="no"
                  width={1437}
                  height={220}
                  className="h-auto"
                  style={{ width: "var(--nav-logo)" }}
                />
              </span>
            </Link>

            <button
              type="button"
              aria-label={`${dict.nav.cart}${cartCount ? ` (${cartCount})` : ""}`}
              onClick={() => {
                handleClose();
                window.dispatchEvent(new Event("cart-open"));
              }}
              className="relative justify-self-end"
            >
              <Handbag
                style={{ width: "var(--nav-icon)", height: "var(--nav-icon)" }}
                strokeWidth={2}
              />
              {cartCount > 0 && (
                <span className="font-archivo-light absolute -top-1.5 right-0 text-[10px] leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <nav className="row-start-2 row-end-6 flex min-h-0 flex-col overflow-hidden">
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            data-lenis-prevent
          >
            {/* The first row starts right under the band, whose bottom border
                is already its top rule — a gap and a second rule there read as
                a stray double line. Air above it (2 December 2026, the
                designer): the first link sat tight against the bar. */}
            <ul className="border-b border-sky pt-[3svh] [&>li:first-child]:border-t-0">
              {mainNav.map((item) => {
                // A plain destination.
                if (!("menu" in item)) {
                  return (
                    <li
                      key={item.key}
                      className="overflow-hidden border-t border-sky"
                    >
                      <Link
                        href={item.href}
                        data-menu-item
                        onClick={handleClose}
                        className={`group block ${INSET} py-4`}
                      >
                        <span className={menuLabelClassName}>
                          {dict.nav[item.key]}
                        </span>
                      </Link>
                    </li>
                  );
                }

                const children = menuChildren[item.menu];
                const label = dict.nav[item.key];

                // Shop with no collections loaded has nothing to expand into,
                // so it falls back to being an ordinary link rather than a
                // toggle that opens onto nothing.
                if (children.length === 0) {
                  return (
                    <li
                      key={item.key}
                      className="overflow-hidden border-t border-sky"
                    >
                      <Link
                        href={item.menu === "shop" ? routes.shop : routes.about}
                        data-menu-item
                        onClick={handleClose}
                        className={`group block ${INSET} py-4`}
                      >
                        <span className={menuLabelClassName}>{label}</span>
                      </Link>
                    </li>
                  );
                }

                const expanded = open && expandedMenu === item.menu;

                return (
                  <li
                    key={item.key}
                    className="overflow-hidden border-t border-sky"
                  >
                    <div className={`${INSET} py-4`}>
                      <button
                        type="button"
                        data-menu-item
                        onClick={() =>
                          setExpandedMenu((current) =>
                            current === item.menu ? null : item.menu,
                          )
                        }
                        aria-expanded={expanded}
                        aria-label={interpolate(
                          expanded ? dict.nav.hideLinks : dict.nav.showLinks,
                          { label },
                        )}
                        className="group flex w-full items-center justify-between gap-4 text-left"
                      >
                        <span className={menuLabelClassName}>{label}</span>
                        <span
                          className="text-label shrink-0 transition-opacity group-hover:opacity-60"
                          aria-hidden
                        >
                          {expanded ? "−" : "+"}
                        </span>
                      </button>
                    </div>

                    <div
                      className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
                      // Sized to the list, not a fixed 24rem: the shop menu grew to the
                      // owners' families (27 November 2026) and was cut off.
                      style={{
                        maxHeight: expanded
                          ? `${children.length * 2 + 2}rem`
                          : "0",
                      }}
                    >
                      <ul
                        className={`flex flex-col gap-2 border-t border-sky ${INSET} py-4`}
                      >
                        {children.map((child) => (
                          <li key={child.href}>
                            {/* A sub-category in the light face, as in the
                                desktop menu — the type marks the level, not
                                an indent. */}
                            <Link
                              href={child.href}
                              onClick={handleClose}
                              className={
                                child.indent
                                  ? "text-caption transition-opacity hover:opacity-60"
                                  : "text-label transition-opacity hover:opacity-60"
                              }
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>

            {menuExtras && (
              <div data-menu-item className="flex flex-col">
                {/* The practical half: where, when, and the shop. */}
                <div
                  className={`flex flex-col items-start gap-4 ${INSET} py-5`}
                >
                  <div className="min-w-0">
                    <p className="text-label">{dict.footer.atelier}</p>
                    <p className="text-body-small mt-2">
                      {siteDetails.contact.street}, {siteDetails.contact.postalCode}{" "}
                      {siteDetails.contact.city}
                    </p>
                    {hours && (
                      <p className="text-body-small">
                        {everyDay ? `${dict.footer.everyDay}, ${hours}` : hours}
                      </p>
                    )}
                  </div>
                  <Link
                    href={routes.shop}
                    onClick={onClose}
                    className="group shrink-0 border border-sky bg-sky px-3 py-2.5 cta-slide"
                  >
                    <span className="text-button inline-flex items-center gap-2">
                      {dict.footer.order}
                      <span aria-hidden>&rarr;</span>
                    </span>
                  </Link>
                </div>
                {/* A Moment photo in the space left; it shrinks first. */}
                <div className={`${INSET} pb-5`}>
                  <div className="relative aspect-[3/2] max-h-[28svh] w-full overflow-hidden">
                    <Image
                      src={menuPhoto}
                      alt=""
                      fill
                      sizes="100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            data-menu-item
            className={`mt-auto shrink-0 border-t border-sky ${INSET} py-4`}
          >
            <div className="flex flex-col gap-3">
              {/* The panel covers the navbar, so its compact switcher is
                  unreachable from here. This row has the width the bar does
                  not, so it carries all three languages outright. */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-5">
                  {socialLinks.map(({ label, href, icon, width, height }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-opacity hover:opacity-60"
                    >
                      <Image
                        src={icon}
                        alt=""
                        width={width}
                        height={height}
                        aria-hidden
                      />
                    </a>
                  ))}
                </div>

                {/* Wider apart than the desktop bar: the targets here are
                    thumb-height, and the space between them is what stops a
                    near miss landing on the wrong language. */}
                <LanguageSwitcher className="shrink-0 gap-5" />
              </div>
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="text-label transition-opacity hover:opacity-60"
                >
                  {phone}
                </a>
              )}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
