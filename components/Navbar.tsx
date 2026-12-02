"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { CompactLanguageSwitcher } from "@/components/LanguageSwitcher";
import { useBarePathname, useDictionary } from "@/components/LocaleProvider";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useGSAP } from "@gsap/react";
import { CircleUserRound, Handbag, Search } from "lucide-react";
import { useLenis } from "lenis/react";
import { cn } from "@/lib/utils";
import { whenIntent } from "@/lib/when-intent";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

import { GridLines } from "@/components/GridLines";

import { AboutNavMenu } from "@/components/AboutNavMenu";
import { EventsNavMenu } from "@/components/EventsNavMenu";
import { AboutListMenu, ShopListMenu } from "@/components/NavListMenu";
import { AboutSimpleMenu, ShopSimpleMenu } from "@/components/NavSimpleMenu";
import { ShopNavMenu } from "@/components/ShopNavMenu";

import {
  getCartSnapshot,
  getServerCartSnapshot,
  subscribeCartCount,
} from "@/lib/cart-store";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { startIntro } from "@/lib/intro";
import { blurFocusWithin, blurOpenOverlayFocus } from "@/lib/overlayFocus";
import { mainNav, routes, type NavMenuKey } from "@/lib/routes";
import { useNavCatalog } from "@/components/NavCatalogProvider";

/**
 * The cart panel, the search panel and the mobile menu are behind a click, so
 * they stay out of the JavaScript every page loads up front: each is fetched
 * as its own chunk and mounted (closed) at the first gesture, or at once
 * if the visitor opens it first. The cart panel alone carries the calendar,
 * the address lookup and the cart actions.
 */
/**
 * The search icon and its panel. Hidden since 29 November 2026 (Thibault: keep
 * it, but not shown for now — 35 products, browsed by family and filters).
 * `true` brings back both icons (desktop and phone) and the panel.
 */
const SHOW_SEARCH = false;

/**
 * The desktop bar's layout, from 1440px (30 November 2026; both on the
 * /v2/nav bench):
 *
 * - "cells" — version D: each entry a block of two cells that fills sky on
 *   hover, three a side of the logo, which spans the four middle cells
 *   (7–10) on the page's centre line: Nos produits · Collaborations ·
 *   Événements | logo | À propos · Où nous trouver · the tools. The
 *   Comptoir café moves under an Événements menu (EventsNavMenu).
 * - "line" — the links as one line of text with an even gap (cells 1–7),
 *   the logo across 8–9, "Où nous trouver" and the tools in 10–16.
 *
 * The phone menu is the same for both.
 */
const NAV_LAYOUT: "cells" | "line" = "line";

/**
 * Over the home's photo hero: "transparent" lets the photo run under the
 * bar until the first scroll (the cream sheet scrubs in); "solid" keeps the
 * cream bar on every page (30 November 2026, tried with the cell layout).
 */
// "transparent" again since 1 December 2026, as on the coffee and events
// pages (white words and lines over the photo).
const NAV_OVER_HERO: "solid" | "transparent" = "transparent";

/**
 * The desktop menus' design (30 November 2026):
 *
 * - "simple" — since 1 December 2026, after Grape & Fig's (NavSimpleMenu):
 *   the links small, in the bar's own type, two large portraits on the
 *   right; the page behind under the cream veil.
 * - "list" — one template for Nos produits and À propos (NavListMenu): the
 *   links large, one a row, sky on hover, and a photo beside them that
 *   follows the hovered link; the page behind under the cream veil.
 * - "grid" — the earlier two: the families in six columns (ShopNavMenu),
 *   the About links small beside two photos (AboutNavMenu); no veil.
 */
const NAV_MENUS = "simple" as "simple" | "list" | "grid";

type DesktopNavItem = {
  key: "shop" | "collaborations" | "events" | "coffee" | "about" | "findUs";
  href: string;
  menu?: NavMenuKey;
};

/** "line": the bar's words, left of the logo, as before. */
const LINE_LEFT: DesktopNavItem[] = mainNav
  .filter((item) => !("side" in item))
  .map((item) => ({
    key: item.key,
    href: item.href,
    menu: "menu" in item ? item.menu : undefined,
  }));

/** "line": the words right of the logo, before the tools. */
const LINE_RIGHT: DesktopNavItem[] = mainNav
  .filter((item) => "side" in item)
  .map((item) => ({
    key: item.key,
    href: item.href,
    menu: "menu" in item ? item.menu : undefined,
  }));

/** "cells": three blocks a side of the logo. */
const CELL_LEFT: DesktopNavItem[] = [
  { key: "shop", href: routes.shop, menu: "shop" },
  { key: "collaborations", href: routes.collaborations },
  { key: "events", href: routes.events, menu: "events" },
];
const CELL_RIGHT: DesktopNavItem[] = [
  { key: "about", href: routes.about, menu: "about" },
  { key: "findUs", href: routes.findUs },
];

/** A block of the cell layout: the whole block is the link and the hover. */
const CELL_LINK_CLASS =
  "font-owners-medium flex h-full w-full items-center px-(--v2-pad) tracking-wide whitespace-nowrap uppercase transition-colors duration-500 hover:bg-sky aria-expanded:bg-sky";

/* The icons are 20px; their tap area is 40px (29 November 2026, phone QA:
   20 × 20 was half the size a thumb needs). An invisible layer around the
   icon, so nothing in the bar moves. */
const HIT_AREA = "relative after:absolute after:-inset-2.5";

const CartPanel = dynamic(
  () => import("@/components/CartPanel").then((m) => m.CartPanel),
  { ssr: false },
);
const SearchPanel = dynamic(
  () => import("@/components/SearchPanel").then((m) => m.SearchPanel),
  { ssr: false },
);
const MobileNavMenu = dynamic(
  () => import("@/components/MobileNavMenu").then((m) => m.MobileNavMenu),
  { ssr: false },
);

const DURATION = 0.48;
const EASE = "power2.out";
const CLOSE_EASE = "power2.inOut";

/*
 * The panel unfurl gets its own pair rather than borrowing DURATION/EASE.
 * Those are tuned for the bar itself — a cream sheet scaling over its own
 * height, where power2.out's fast first frames read as responsive. The menu is
 * several times taller, and on that distance the same curve is past 40% before
 * the eye has caught up: it slams to nearly open and then creeps the last
 * stretch. An in-out curve gives the height a start as well as a stop.
 */
const MENU_DURATION = 0.62;
const MENU_EASE = "power2.inOut";

const MENU_CONTENT_OFFSET = 14;
/* Late enough that the content rises into a panel already making room for it,
   early enough that it has settled by the time the height does. */
const CONTENT_REVEAL_AT = 0.42;

const TRANSPARENT_NAV_SELECTOR = "[data-transparent-nav]";
const TRANSPARENT_NAV_PATHS: ReadonlySet<string> = new Set([
  routes.home,
  // The previous home, kept at /v1: its hero is a photograph too.
  "/v1",
]);
/**
 * Pages whose hero gets the transparent bar whatever NAV_OVER_HERO says (1
 * December 2026, a trial on the coffee page: white words over the photo,
 * the cream sheet scrubbing in on the first scroll).
 */
const TRANSPARENT_NAV_TRIAL_PATHS: ReadonlySet<string> = new Set([
  routes.coffee,
  // The events page too, the same day.
  routes.events,
  // The Flip reveal's test page, as the home it is drawn for.
  "/v2/hero-flip",
  // The home hero without its veil, for Ononto (1 December 2026).
  "/v2/hero-sans-voile",
  // The rising title on the coffee and events heroes (2 December 2026).
  "/v2/hero-words",
]);
/** Must match --breakpoint-nav in app/globals.css. */
const NAV_MOBILE_MQ = "(width < 90rem)";

function subscribeMobileNav(onStoreChange: () => void) {
  const mq = window.matchMedia(NAV_MOBILE_MQ);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getMobileNavSnapshot() {
  return window.matchMedia(NAV_MOBILE_MQ).matches;
}

/*
 * useSyncExternalStore hands back the server snapshot (desktop) for the whole
 * hydration render, so anything keyed off `isMobileNav` is wrong for the first
 * commit. Effects run on the client, where the media query can just be asked
 * directly — that keeps mobile from building a ScrollTrigger and a 0.48s
 * colour/filter timeline it is about to discard, in the same frames the hero
 * reveal is trying to animate.
 */
function allowsTransparentNavNow(hasTransparentHero: boolean) {
  if (!hasTransparentHero || typeof window === "undefined") return false;
  return !window.matchMedia(NAV_MOBILE_MQ).matches;
}

function getMobileNavServerSnapshot() {
  return false;
}

// The nav turns cream almost immediately: the wipe completes over the first
// NAV_SCROLL_REVEAL_DISTANCE pixels of scroll rather than waiting for the hero
// to leave the viewport.
const NAV_SCROLL_REVEAL_DISTANCE = 120;

const CREAM = "#f8f7f2";
const BLACK = "#000000";

/**
 * Over a light hero photo (`data-hero-tone="light"`, set in the Studio) the
 * transparent bar is the hover state without its cream sheet: black links,
 * black logo. Read from the page at animation time; the first paint gets the
 * same answer from CSS (`--nav-on-hero`, globals.css), so there is no flash
 * of cream type over a light photo.
 */
function heroIsLight() {
  return (
    typeof document !== "undefined" &&
    document.querySelector('[data-hero-tone="light"]') !== null
  );
}

type NavAppearance = {
  solid: boolean;
  expanded: boolean;
  immediate?: boolean;
};

/**
 * The nav band's height, fractionally.
 *
 * `offsetHeight` rounds to a whole pixel, and --grid-band is 8.6svh — 77.4px on
 * a 900px viewport, reported as 77. The background carrying the navbar's bottom
 * rule is sized from this, so the rounding put that rule 0.4px above where the
 * grid says the band ends, and every other band on the site drew it 0.4px
 * lower. Sub-pixel, but it is the difference between two rules meeting and two
 * rules nearly meeting.
 */
function navBandHeight(nav: HTMLElement) {
  return nav.getBoundingClientRect().height;
}

/**
 * Every write of the background's height carries `autoRound: false`. GSAP's
 * CSSPlugin rounds pixel values to whole numbers by default, so the fractional
 * band above survives being measured only to be rounded away on the way in.
 */

export function Navbar() {
  /*
   * Read rather than passed in. The collections come from the server through
   * the provider, so the nav's links are in the HTML; the products arrive on
   * idle, because they are only ever seen after a hover or a click and would
   * otherwise cost every page ~21 KB of RSC payload. See NavCatalogProvider.
   */
  const { products, collections, load: loadCatalog } = useNavCatalog();
  const pathname = usePathname();
  // Compared without the language segment: usePathname returns "/fr", and the
  // routes these are checked against have no locale on them.
  const barePathname = useBarePathname();
  const lenis = useLenis();
  const hasTransparentHero =
    (NAV_OVER_HERO === "transparent" &&
      TRANSPARENT_NAV_PATHS.has(barePathname)) ||
    TRANSPARENT_NAV_TRIAL_PATHS.has(barePathname);
  const isMobileNav = useSyncExternalStore(
    subscribeMobileNav,
    getMobileNavSnapshot,
    getMobileNavServerSnapshot,
  );
  const allowsTransparentNav = hasTransparentHero && !isMobileNav;

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Which nav panel is open, if any. Was a shop-only boolean until "About"
  // grew children too.
  const [openNavMenu, setOpenNavMenu] = useState<NavMenuKey | null>(null);
  // Which menu the panel *renders*, which is not the same question as which one
  // is open. `openNavMenu` goes null the moment you hover away, but the panel
  // spends the next 0.48s collapsing — long enough to watch it swap to the
  // other menu on the way out if the content is keyed off the open state.
  const [shownNavMenu, setShownNavMenu] = useState<NavMenuKey>("shop");
  const [navHovered, setNavHovered] = useState(false);
  const [navSolid, setNavSolid] = useState(!allowsTransparentNav);
  const [prevPathname, setPrevPathname] = useState(pathname);

  const overlayOpen = cartOpen || searchOpen || menuOpen;
  const navExpanded = openNavMenu !== null && !overlayOpen && !isMobileNav;

  // Both only ever touch refs and setState, so neither has anything to depend
  // on. Stable identities are what let the effects below list them honestly
  // instead of silencing the exhaustive-deps rule.
  const releaseShopMenuFocus = useCallback(() => {
    blurFocusWithin(menuRef.current);
  }, []);

  const withOverlayFocusRelease = useCallback(
    (update: () => void) => {
      blurOpenOverlayFocus();
      releaseShopMenuFocus();
      update();
    },
    [releaseShopMenuFocus],
  );

  const cart = useSyncExternalStore(
    subscribeCartCount,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const cartCount = cart?.totalQuantity ?? 0;

  // See the note on the dynamic imports above: mount the panels at the
  // visitor's first gesture (lib/when-intent.ts), or as soon as one is asked
  // for.
  const [panelsIdle, setPanelsIdle] = useState(false);
  useEffect(() => whenIntent(() => setPanelsIdle(true)), []);
  const mountPanels = panelsIdle || menuOpen || cartOpen || searchOpen;

  // The navbar's own drop is gated on this, and it mounts on every route, so
  // this is what guarantees the gate always opens.
  useEffect(() => {
    startIntro();
  }, []);

  // AddToCartButton opens the panel after a successful add.
  useEffect(() => {
    const openCart = () => {
      withOverlayFocusRelease(() => {
        setMenuOpen(false);
        setSearchOpen(false);
        setOpenNavMenu(null);
        setCartOpen(true);
      });
    };

    window.addEventListener("cart-open", openCart);
    return () => window.removeEventListener("cart-open", openCart);
  }, [withOverlayFocusRelease]);

  // ?cart=open opens the panel on arrival — where /cart redirects (the panel
  // is the only order form since 28 November 2026), e.g. from Shopify's
  // "back to cart". The parameter is dropped so a reload does not reopen it.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("cart") !== "open") return;
    url.searchParams.delete("cart");
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("cart-open"));
  }, [pathname]);

  const headerRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuInnerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLSpanElement>(null);
  const navTweenRef = useRef<gsap.core.Timeline | null>(null);
  const menuMeasureAttemptsRef = useRef(0);
  const scrollNavTriggerRef = useRef<ScrollTriggerType | null>(null);
  const hasTransparentHeroRef = useRef(allowsTransparentNav);
  const navHoveredRef = useRef(navHovered);
  const navExpandedRef = useRef(navExpanded);
  const overlayOpenRef = useRef(overlayOpen);

  // Closing the panel as the route changes is state, and adjusting state during
  // render is the point of this branch — it lands before paint, so the old menu
  // never flashes over the new page.
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpenNavMenu(null);
  }

  // Follows the open menu on the way in and ignores it on the way out, so the
  // closing panel keeps showing what you were looking at. Adjusted during
  // render for the same reason as the line above: a frame of the wrong menu is
  // exactly what this prevents.
  if (openNavMenu !== null && openNavMenu !== shownNavMenu) {
    setShownNavMenu(openNavMenu);
  }

  // Releasing the focus it held is *not* state: it reaches into the DOM, which
  // render must not do. It waits for the commit instead, which is soon enough —
  // the panel it blurs is on its way out either way.
  useEffect(() => {
    releaseShopMenuFocus();
  }, [pathname, releaseShopMenuFocus]);

  const isNavSolid = allowsTransparentNav
    ? navSolid || navHovered || overlayOpen || navExpanded
    : true;

  // Keep refs current before GSAP reads them — useEffect is too late for the
  // hover-leave path.
  useLayoutEffect(() => {
    hasTransparentHeroRef.current = allowsTransparentNavNow(hasTransparentHero);
    navHoveredRef.current = navHovered;
    navExpandedRef.current = navExpanded;
    overlayOpenRef.current = overlayOpen;
  });

  const shouldScrollControlNav = () =>
    hasTransparentHeroRef.current &&
    !navHoveredRef.current &&
    !overlayOpenRef.current &&
    !navExpandedRef.current;

  /** Drive the whole appearance off a single 0→1 scrub value. */
  const applyScrollNavAppearance = (progress: number, navHeight: number) => {
    const bg = bgRef.current;
    const nav = navRef.current;
    const logo = logoRef.current;
    if (!bg || !nav || !logo) return;

    const links = nav.querySelectorAll<HTMLElement>("[data-nav-link]");
    const clamped = gsap.utils.clamp(0, 1, progress);

    navTweenRef.current?.kill();
    gsap.killTweensOf(bg);

    // The scrub only runs with the panel closed (shouldScrollControlNav), but
    // it can take over while the panel is still closing — scrolling as the
    // pointer leaves. Killing that tween used to leave the panel half open,
    // its links and photographs floating over the page while the cream sheet
    // snapped to the bar. Close it with the sheet, in the same frame.
    const menu = menuRef.current;
    const menuInner = menuInnerRef.current;
    if (menu && menuInner) {
      gsap.killTweensOf([menu, menuInner]);
      gsap.set(menu, { height: 0 });
      gsap.set(menuInner, { autoAlpha: 0, y: MENU_CONTENT_OFFSET });
    }

    gsap.set(bg, {
      transformOrigin: "top center",
      scaleY: clamped,
      height: navHeight,
      autoRound: false,
    });
    const light = heroIsLight();
    gsap.set(links, {
      color: light ? BLACK : gsap.utils.interpolate(CREAM, BLACK, clamped),
    });
    gsap.set(logo, { filter: `brightness(${light ? 0 : 1 - clamped})` });

    const solid = clamped >= 0.5;
    setNavSolid((current) => (current === solid ? current : solid));
  };

  const syncScrollNavAppearance = () => {
    const nav = navRef.current;
    const trigger = scrollNavTriggerRef.current;
    if (!nav || !trigger || !shouldScrollControlNav()) return;

    applyScrollNavAppearance(trigger.progress, navBandHeight(nav));
  };

  const runNavAnimation = ({
    solid,
    expanded,
    immediate = false,
  }: NavAppearance) => {
    const nav = navRef.current;
    const bg = bgRef.current;
    const menu = menuRef.current;
    const menuInner = menuInnerRef.current;
    const logo = logoRef.current;
    if (!nav || !bg || !logo) return;

    navTweenRef.current?.kill();
    if (menu) gsap.killTweensOf(menu);
    if (menuInner) gsap.killTweensOf(menuInner);
    gsap.killTweensOf(bg);

    const links = nav.querySelectorAll<HTMLElement>("[data-nav-link]");
    const navHeight = navBandHeight(nav);
    const menuHeight =
      expanded && menuInner
        ? Math.max(menuInner.offsetHeight, menuInner.scrollHeight)
        : 0;
    const duration = immediate ? 0 : DURATION;
    const colorAt = duration * 0.52;

    gsap.set(bg, { transformOrigin: "top center" });

    const tl = gsap.timeline({
      defaults: { duration, ease: EASE, overwrite: "auto", autoRound: false },
    });
    navTweenRef.current = tl;

    const menuCurrentH = menu
      ? Number(gsap.getProperty(menu, "height") ?? 0)
      : 0;
    const menuIsOpen = menuCurrentH > 1;

    if (solid) {
      tl.set(links, { color: BLACK }, 0);
      tl.set(logo, { filter: "brightness(0)" }, 0);

      const showMenu =
        expanded && menu != null && menuInner != null && menuHeight > 0;

      if (showMenu) {
        if (!menuIsOpen) {
          tl.set(menuInner, { autoAlpha: 0, y: MENU_CONTENT_OFFSET }, 0);
        }

        const menuDuration = immediate ? 0 : MENU_DURATION;

        /* One duration and one curve for both. The cream sheet is what the
           panel's bottom border is drawn on, so any difference between the two
           shows up as the rule detaching from the content it belongs to for
           the whole length of the tween. */
        tl.to(
          bg,
          {
            scaleY: 1,
            height: navHeight + menuHeight,
            duration: menuDuration,
            ease: MENU_EASE,
          },
          0,
        );
        tl.to(
          menu,
          { height: menuHeight, duration: menuDuration, ease: MENU_EASE },
          0,
        );
        tl.to(
          menuInner,
          {
            autoAlpha: 1,
            y: 0,
            duration: menuDuration * 0.55,
          },
          menuDuration * CONTENT_REVEAL_AT,
        );
      } else if (menuIsOpen && menu && menuInner) {
        tl.to(
          menuInner,
          {
            autoAlpha: 0,
            y: MENU_CONTENT_OFFSET,
            duration: duration * 0.28,
            ease: "power1.out",
          },
          0,
        );
        tl.to(menu, { height: 0, ease: CLOSE_EASE }, 0);
        tl.to(bg, { scaleY: 1, height: navHeight, ease: CLOSE_EASE }, 0);
      } else {
        if (menu) tl.set(menu, { height: 0 });
        if (menuInner)
          tl.set(menuInner, { autoAlpha: 0, y: MENU_CONTENT_OFFSET });
        tl.to(
          bg,
          { scaleY: 1, height: navHeight, duration: duration * 0.75 },
          0,
        );
      }
    } else {
      if (menuIsOpen && menu && menuInner) {
        tl.to(
          menuInner,
          {
            autoAlpha: 0,
            y: MENU_CONTENT_OFFSET,
            duration: duration * 0.28,
            ease: "power1.out",
          },
          0,
        );
        tl.to(menu, { height: 0, ease: CLOSE_EASE }, 0);
        tl.to(bg, { scaleY: 0, height: navHeight, ease: CLOSE_EASE }, 0);
      } else {
        if (menu) tl.set(menu, { height: 0 });
        if (menuInner)
          tl.set(menuInner, { autoAlpha: 0, y: MENU_CONTENT_OFFSET });
        tl.to(bg, { scaleY: 0, height: navHeight, ease: CLOSE_EASE }, 0);
      }
      const light = heroIsLight();
      tl.to(
        links,
        { color: light ? BLACK : CREAM, duration: duration * 0.35 },
        colorAt,
      );
      tl.to(
        logo,
        {
          filter: light ? "brightness(0)" : "brightness(1)",
          duration: duration * 0.35,
        },
        colorAt,
      );
    }

    if (immediate) tl.progress(1, false);

    if (
      expanded &&
      menuInner &&
      menuHeight === 0 &&
      menuMeasureAttemptsRef.current < 2
    ) {
      menuMeasureAttemptsRef.current += 1;
      requestAnimationFrame(() => {
        runNavAnimation({ solid, expanded, immediate });
      });
      return;
    }

    if (menuHeight > 0) {
      menuMeasureAttemptsRef.current = 0;
    }
  };

  const runNavAnimationRef = useRef(runNavAnimation);
  useLayoutEffect(() => {
    runNavAnimationRef.current = runNavAnimation;
  });

  useLayoutEffect(() => {
    menuMeasureAttemptsRef.current = 0;
  }, [pathname]);

  // Scrub the nav from transparent to cream across the bottom of the hero.
  useGSAP(
    () => {
      const bg = bgRef.current;
      const nav = navRef.current;
      if (!bg || !nav) return;

      // Not `allowsTransparentNav` — that is still the desktop server snapshot
      // on a mobile hydration pass.
      if (!allowsTransparentNavNow(hasTransparentHero)) {
        runNavAnimation({ solid: true, expanded: false, immediate: true });
        return;
      }

      const isHovered = shellRef.current?.matches(":hover") ?? false;
      if (!isHovered) {
        gsap.set(bg, {
          transformOrigin: "top center",
          scaleY: 0,
          height: navBandHeight(nav),
          autoRound: false,
        });
      }

      const transparentSection = document.querySelector(
        TRANSPARENT_NAV_SELECTOR,
      );
      if (!transparentSection) {
        runNavAnimation({ solid: true, expanded: false, immediate: true });
        return;
      }

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const trigger = ScrollTrigger.create({
        trigger: transparentSection,
        start: "top top",
        end: `top top-=${NAV_SCROLL_REVEAL_DISTANCE}`,
        invalidateOnRefresh: true,
        ...(reduceMotion
          ? {
              onEnter: () => {
                if (!shouldScrollControlNav()) return;
                applyScrollNavAppearance(1, navBandHeight(nav));
              },
              onLeaveBack: () => {
                if (!shouldScrollControlNav()) return;
                applyScrollNavAppearance(0, navBandHeight(nav));
              },
            }
          : {
              scrub: true,
              onUpdate: (self) => {
                if (!shouldScrollControlNav()) return;
                applyScrollNavAppearance(self.progress, navBandHeight(nav));
              },
            }),
        onRefresh: (self) => {
          if (!shouldScrollControlNav()) return;
          applyScrollNavAppearance(
            reduceMotion ? Number(self.isActive) : self.progress,
            navBandHeight(nav),
          );
        },
      });

      scrollNavTriggerRef.current = trigger;
      syncScrollNavAppearance();

      return () => {
        scrollNavTriggerRef.current = null;
        trigger.kill();
      };
    },
    { scope: headerRef, dependencies: [allowsTransparentNav, pathname] },
  );

  // Park the shop submenu off-screen before its first open.
  useGSAP(
    () => {
      const menu = menuRef.current;
      const menuInner = menuInnerRef.current;
      if (!menu || !menuInner) return;

      gsap.set(menu, { height: 0, overflow: "hidden" });
      gsap.set(menuInner, { autoAlpha: 0, y: MENU_CONTENT_OFFSET });
    },
    { scope: headerRef },
  );

  // Hover over the hero forces the cream state; leaving hands control back to
  // the scrub.
  useGSAP(
    () => {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const allowsTransparent = allowsTransparentNavNow(hasTransparentHero);

      if (!allowsTransparent) {
        runNavAnimation({
          solid: true,
          expanded: navExpanded,
          immediate: reduceMotion || overlayOpen,
        });
        return;
      }

      if (!navHovered && !overlayOpen && !navExpanded) {
        const progress = scrollNavTriggerRef.current?.progress ?? 0;

        if (progress <= 0.01) {
          runNavAnimation({
            solid: false,
            expanded: false,
            immediate: reduceMotion,
          });
        } else if (progress >= 0.99) {
          runNavAnimation({
            solid: true,
            expanded: false,
            immediate: reduceMotion,
          });
        } else {
          syncScrollNavAppearance();
        }
        return;
      }

      runNavAnimation({
        solid: isNavSolid,
        expanded: navExpanded,
        immediate: reduceMotion || overlayOpen,
      });
    },
    {
      scope: headerRef,
      dependencies: [
        navHovered,
        allowsTransparentNav,
        isNavSolid,
        navExpanded,
        overlayOpen,
        collections.length,
      ],
    },
  );

  useGSAP(
    () => {
      const menuInner = menuInnerRef.current;
      const menu = menuRef.current;
      const bg = bgRef.current;
      const nav = navRef.current;
      if (!menuInner || !menu || !bg || !nav || !navExpanded) return;

      /*
       * observe() delivers the element's current size straight away, and that
       * first callback lands a frame into the open timeline. It carries no new
       * information — it is the same measurement the unfurl was just built
       * from — but acting on it overwrites that tween with a short correction,
       * which is what made the panel snap open rather than open. Only a real
       * change in the content, such as swapping Shop for About while the panel
       * is already down, is worth a tween here.
       */
      let measured = false;

      const observer = new ResizeObserver(() => {
        if (!measured) {
          measured = true;
          return;
        }
        if (!navExpandedRef.current) return;

        const navHeight = navBandHeight(nav);
        const menuHeight = menuInner.offsetHeight;
        const duration = MENU_DURATION * 0.5;

        gsap.to(menu, {
          height: menuHeight,
          duration,
          ease: MENU_EASE,
          overwrite: "auto",
        });
        gsap.to(bg, {
          height: navHeight + menuHeight,
          duration,
          ease: MENU_EASE,
          overwrite: "auto",
          autoRound: false,
        });
      });

      observer.observe(menuInner);
      return () => observer.disconnect();
    },
    {
      scope: headerRef,
      dependencies: [navExpanded],
    },
  );

  /* Moved down onto the bar's centre line, where the icons sit (28 November
     2026, measured at 1440: capitals 3.25px above the icons — 1.5px from the
     lift of the underline's 3px of padding, 1.75px because capitals sit above
     the middle of their line, having no descenders). A whole 3px, not 3.25:
     at a fractional offset the 1px hover underline fell between two pixel
     rows and drew grey instead of black. 0.25px off centre does not show. */
  const navLinkClassName =
    "animated-underline font-owners-medium uppercase tracking-wide translate-y-[3px]";

  const dict = useDictionary();

  // The last press on a menu link: made by touch (no hover to have opened
  // the menu first), and whether its menu was already open then.
  const lastPress = useRef({ touch: false, wasOpen: false });

  const openNavMenuFor = (key: NavMenuKey) => () => {
    if (cartOpen || searchOpen || menuOpen || isMobileNav) return;
    // No-op once the idle prefetch has run, which it almost always will have.
    // This is the safety net for the visitor who reaches for the menu first.
    loadCatalog();
    setOpenNavMenu(key);
  };

  const closeNavMenu = () => {
    releaseShopMenuFocus();
    setOpenNavMenu(null);
  };

  /** Hover and focus on an entry's box: its menu opens, or any menu closes. */
  const desktopEntryHandlers = (item: DesktopNavItem) =>
    item.menu
      ? {
          onMouseEnter: openNavMenuFor(item.menu),
          onFocus: openNavMenuFor(item.menu),
        }
      : { onMouseEnter: closeNavMenu };

  const desktopLink = (item: DesktopNavItem, className: string) => {
    const menu = item.menu;
    if (!menu) {
      return (
        <Link href={item.href} className={className} data-nav-link>
          {dict.nav[item.key]}
        </Link>
      );
    }
    /* A link that also opens its menu (28 November 2026): hover or focus
       opens the panel, a click goes to the page. With no hover (a touch
       screen wide enough for the full bar) the first tap opens the menu
       and a second one follows the link. */
    return (
      <Link
        href={item.href}
        className={className}
        data-nav-link
        aria-expanded={openNavMenu === menu}
        aria-haspopup="true"
        onPointerDown={(event) => {
          lastPress.current = {
            touch: event.pointerType === "touch",
            wasOpen: openNavMenu === menu,
          };
        }}
        onClick={(event) => {
          // Judged at the press, not now: a touch also fires a
          // compatibility mouseenter before the click, which would
          // already have opened the menu.
          if (lastPress.current.touch && !lastPress.current.wasOpen) {
            event.preventDefault();
            withOverlayFocusRelease(() => {
              setMenuOpen(false);
              setCartOpen(false);
              setSearchOpen(false);
              setOpenNavMenu(menu);
            });
            return;
          }
          closeNavMenu();
        }}
      >
        {dict.nav[item.key]}
      </Link>
    );
  };

  const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (barePathname !== routes.home) return;

    event.preventDefault();
    withOverlayFocusRelease(() => {
      setMenuOpen(false);
      setCartOpen(false);
      setSearchOpen(false);
      setOpenNavMenu(null);
    });

    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useLayoutEffect(() => {
    if (!overlayOpen) return;

    menuMeasureAttemptsRef.current = 0;
    runNavAnimationRef.current({
      solid: isNavSolid,
      expanded: false,
      immediate: true,
    });
  }, [overlayOpen, isNavSolid]);

  useLayoutEffect(() => {
    if (navExpanded) return;

    const menu = menuRef.current;
    const bg = bgRef.current;
    const nav = navRef.current;
    if (!menu || !bg || !nav) return;

    const menuCurrentH = Number(gsap.getProperty(menu, "height") ?? 0);
    const navHeight = navBandHeight(nav);
    const bgHeight = Number(gsap.getProperty(bg, "height") ?? 0);

    if (menuCurrentH <= 1 && bgHeight <= navHeight + 1) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    runNavAnimationRef.current({
      solid: isNavSolid,
      expanded: false,
      immediate: reduceMotion || overlayOpen,
    });
  }, [navExpanded, isNavSolid, overlayOpen]);

  return (
    <>
      {/* The page behind an open menu (list menus): the cream veil and
        slight blur of the cart. Outside the header, which GSAP moves. */}
      {NAV_MENUS !== "grid" && (
        <div
          aria-hidden
          className="overlay-veil pointer-events-none fixed inset-0 z-39 transition-opacity duration-500"
          style={{ opacity: navExpanded ? 1 : 0 }}
        />
      )}
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-(--announcement-h) z-40"
        {...(hasTransparentHero ? { "data-nav-transparent": "" } : {})}
      >
        <div
          ref={shellRef}
          data-nav-intro
          data-nav-shell
          className="relative"
          onMouseEnter={() => {
            navHoveredRef.current = true;
            setNavHovered(true);
          }}
          onMouseLeave={() => {
            navHoveredRef.current = false;
            setNavHovered(false);
            if (!cartOpen && !searchOpen) {
              closeNavMenu();
            }
          }}
        >
          <div
            ref={bgRef}
            data-nav-bg
            className="pointer-events-none absolute inset-x-0 top-0 border-b border-sky bg-cream"
            style={{
              transform: allowsTransparentNav ? "scaleY(0)" : "scaleY(1)",
              transformOrigin: "top center",
            }}
            aria-hidden="true"
          >
            <GridLines lineClassName="bg-sky" />
          </div>

          {/* Links, logo and icons a cell's padding in from the frame's
            lines (--v2-pad), like every v2 section's text, so the bar lines
            up with the page under it (25 November 2026). From the full bar
            up (1440px, where the page has 16 cells) it is laid on those 16
            cells, not on the old 7-column grid (30 November 2026): the links
            in cells 1–7, the logo across 8–9 (the centre line), the icons in
            10–16. The links stay one line of text with an even gap — words
            forced one per cell would leave uneven gaps. */}
          <nav
            ref={navRef}
            className="relative grid min-h-(--grid-band) grid-cols-3 items-center px-[calc(var(--grid-margin)_+_var(--v2-pad))] select-none nav:grid-cols-[var(--grid-margin)_repeat(16,minmax(0,1fr))_var(--grid-margin)] nav:px-0"
            style={{
              // Cream over the hero, unless it is a light photo (CSS var).
              color: allowsTransparentNav
                ? `var(--nav-on-hero, ${CREAM})`
                : BLACK,
            }}
          >
            {/* Mobile: menu + search sit together on the left. */}
            <div
              className="flex items-center gap-3.5 justify-self-start nav:hidden"
              onMouseEnter={closeNavMenu}
            >
              <button
                type="button"
                aria-label={dict.nav.openMenu}
                data-nav-link
                className={HIT_AREA}
                onClick={() =>
                  withOverlayFocusRelease(() => {
                    setSearchOpen(false);
                    setCartOpen(false);
                    setOpenNavMenu(null);
                    setMenuOpen(true);
                  })
                }
              >
                {/* In words, not the three-line icon (30 November 2026): the
                  bar is all words, and the open menu's "Fermer" takes this
                  place in the same type. */}
                <span className="text-button">{dict.nav.menu}</span>
              </button>
              {SHOW_SEARCH && (
                <button
                  type="button"
                  aria-label={dict.nav.search}
                  data-nav-link
                  onClick={() =>
                    withOverlayFocusRelease(() => {
                      loadCatalog();
                      setMenuOpen(false);
                      setCartOpen(false);
                      setOpenNavMenu(null);
                      setSearchOpen(true);
                    })
                  }
                >
                  <Search style={iconStyle} strokeWidth={2} />
                </button>
              )}
            </div>

            <ul
              // nowrap stays: without it a label that outgrows the row folds
              // onto two lines inside a box that still measures as fitting,
              // which hides the problem instead of showing it.
              className={
                NAV_LAYOUT === "cells"
                  ? "hidden min-w-0 whitespace-nowrap nav:col-start-2 nav:col-end-8 nav:grid nav:grid-cols-3 nav:self-stretch"
                  : "hidden min-w-0 whitespace-nowrap nav:col-start-2 nav:col-end-9 nav:flex nav:items-center nav:gap-3 nav:pl-(--v2-pad)"
              }
              style={{ fontSize: "var(--nav-text)" }}
            >
              {(NAV_LAYOUT === "cells" ? CELL_LEFT : LINE_LEFT).map(
                (item, index) => (
                  <li
                    key={item.key}
                    {...desktopEntryHandlers(item)}
                    // Cells: a rule between blocks; the first sits on the
                    // margin's line, which the bar already draws.
                    className={
                      NAV_LAYOUT === "cells"
                        ? cn("flex", index > 0 && "border-l border-sky")
                        : undefined
                    }
                  >
                    {desktopLink(
                      item,
                      NAV_LAYOUT === "cells"
                        ? CELL_LINK_CLASS
                        : navLinkClassName,
                    )}
                  </li>
                ),
              )}
            </ul>

            {/* The -1.5px is optical, not layout. The links are uppercase, so
              their line box reserves descender space no glyph fills and the
              caps ride above its centre; the logo is a tight-cropped SVG whose
              box is its ink, so it centres true and reads low beside them.
              Scoped to nav: because below that the links are hidden and the
              logo sits against the icons, which are square and need no nudge.
              Lives on the Link, not the span — GSAP owns the span's filter. */}
            <Link
              href={routes.home}
              aria-label={dict.nav.home}
              className={cn(
                "flex justify-center justify-self-center nav:translate-y-[-1.5px]",
                NAV_LAYOUT === "cells"
                  ? // Cells 7-10, a rule each side (its own on the left, the
                    // next block's on the right); the same width of padding
                    // on the right keeps it on the page's centre line.
                    "nav:col-start-8 nav:col-end-12 nav:items-center nav:self-stretch nav:justify-self-stretch nav:border-l nav:border-sky nav:pr-(--grid-line)"
                  : "nav:col-start-9 nav:col-end-11",
              )}
              onMouseEnter={closeNavMenu}
              onClick={handleLogoClick}
            >
              <span ref={logoRef} data-nav-logo className="inline-flex">
                <Image
                  src="/brand/Moment-Logotype.svg"
                  alt="Moment"
                  translate="no"
                  width={1437}
                  height={220}
                  preload
                  className="h-auto"
                  style={{ width: "var(--nav-logo)" }}
                />
              </span>
            </Link>

            <div
              className={
                NAV_LAYOUT === "cells"
                  ? "flex items-center gap-4 justify-self-end nav:col-start-12 nav:col-end-18 nav:grid nav:grid-cols-3 nav:items-stretch nav:gap-0 nav:self-stretch nav:justify-self-stretch"
                  : "flex items-center gap-4 justify-self-end nav:col-start-11 nav:col-end-18 nav:justify-end nav:pr-(--v2-pad)"
              }
              onMouseEnter={NAV_LAYOUT === "cells" ? undefined : closeNavMenu}
            >
              {/* Cells: À propos and Où nous trouver as blocks. */}
              {NAV_LAYOUT === "cells" &&
                CELL_RIGHT.map((item) => (
                  <div
                    key={item.key}
                    {...desktopEntryHandlers(item)}
                    className="hidden border-l border-sky nav:flex"
                    style={{ fontSize: "var(--nav-text)" }}
                  >
                    {desktopLink(item, CELL_LINK_CLASS)}
                  </div>
                ))}

              {/* Line: "Où nous trouver" with the tools, the label alone (the
                pin beside it left on 28 November 2026). */}
              {/* À propos joined them on 2 December 2026, with its menu. */}
              {NAV_LAYOUT === "line" &&
                LINE_RIGHT.map((item) => (
                  <div
                    key={item.key}
                    {...desktopEntryHandlers(item)}
                    className="hidden nav:block"
                    style={{ fontSize: "var(--nav-text)" }}
                  >
                    {desktopLink(item, navLinkClassName)}
                  </div>
                ))}

              {/* The tools: on a phone and in the line layout they sit in the
                row as before (`contents`); in the cell layout they share
                the last block, spread across it. */}
              <div
                className={
                  NAV_LAYOUT === "cells"
                    ? "contents nav:flex nav:items-center nav:justify-between nav:border-l nav:border-sky nav:px-(--v2-pad)"
                    : "contents"
                }
                onMouseEnter={NAV_LAYOUT === "cells" ? closeNavMenu : undefined}
              >
                {SHOW_SEARCH && (
                  <button
                    type="button"
                    aria-label={dict.nav.search}
                    data-nav-link
                    className="hidden nav:block"
                    onClick={() =>
                      withOverlayFocusRelease(() => {
                        loadCatalog();
                        setMenuOpen(false);
                        setCartOpen(false);
                        setOpenNavMenu(null);
                        setSearchOpen(true);
                      })
                    }
                  >
                    <Search style={iconStyle} strokeWidth={2} />
                  </button>
                )}

                <Link
                  href={routes.account}
                  aria-label={dict.nav.account}
                  data-nav-link
                  className={cn(HIT_AREA, "hidden nav:block")}
                >
                  <CircleUserRound style={iconStyle} strokeWidth={2} />
                </Link>

                {/* Only the current language, opening onto the others — at every
                width since 27 November 2026: three codes side by side cost
                the bar room for something changed once, if ever. */}
                <CompactLanguageSwitcher />

                <button
                  type="button"
                  aria-label={`${dict.nav.cart}${cartCount ? ` (${cartCount})` : ""}`}
                  data-nav-link
                  onClick={() =>
                    withOverlayFocusRelease(() => {
                      setMenuOpen(false);
                      setSearchOpen(false);
                      setOpenNavMenu(null);
                      setCartOpen(true);
                    })
                  }
                  className={HIT_AREA}
                >
                  <Handbag style={iconStyle} strokeWidth={2} />
                  {cartCount > 0 && (
                    <span className="font-archivo-light absolute -top-1.5 right-0 text-[10px] leading-none nav:-right-2">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </nav>

          <div
            ref={menuRef}
            className={`relative hidden h-0 overflow-hidden nav:grid nav:grid-cols-(--grid-columns) ${
              navExpanded ? "" : "pointer-events-none"
            }`}
            aria-hidden={!navExpanded}
            inert={!navExpanded}
          >
            {/* self-start: the panel is a grid with a tweened height, and a
              stretched item takes that height as its own — so measuring About
              while Shop's height was still applied read back Shop's height,
              and the panel never shrank. Unstretched, it measures its content. */}
            <div ref={menuInnerRef} className="self-start nav:col-span-full">
              {shownNavMenu === "events" ? (
                <EventsNavMenu
                  onNavigate={releaseShopMenuFocus}
                  open={navExpanded && openNavMenu === "events"}
                />
              ) : NAV_MENUS === "simple" && shownNavMenu === "about" ? (
                <AboutSimpleMenu onNavigate={releaseShopMenuFocus} />
              ) : NAV_MENUS === "simple" ? (
                <ShopSimpleMenu
                  collections={collections}
                  onNavigate={releaseShopMenuFocus}
                />
              ) : NAV_MENUS === "list" && shownNavMenu === "about" ? (
                <AboutListMenu onNavigate={releaseShopMenuFocus} />
              ) : NAV_MENUS === "list" ? (
                <ShopListMenu
                  collections={collections}
                  onNavigate={releaseShopMenuFocus}
                />
              ) : shownNavMenu === "about" ? (
                <AboutNavMenu
                  onNavigate={releaseShopMenuFocus}
                  open={navExpanded && openNavMenu === "about"}
                />
              ) : (
                <ShopNavMenu
                  products={products}
                  collections={collections}
                  onNavigate={releaseShopMenuFocus}
                />
              )}
            </div>
          </div>
        </div>

        {mountPanels && (
          <>
            <MobileNavMenu
              open={menuOpen}
              onClose={() => setMenuOpen(false)}
              collections={collections}
            />
            {SHOW_SEARCH && (
              <SearchPanel
                open={searchOpen}
                onClose={() => setSearchOpen(false)}
                products={products}
              />
            )}
            <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} />
          </>
        )}
      </header>
    </>
  );
}

/* Stroke 2, not 1.5 (28 November 2026): drawn on a 24-unit grid and shown
   at 18px, 1.5 came out ~1.1px — lighter than Owners Medium's ~1.6px stems
   beside it. 2 lands at ~1.5px, the letters' weight. */
const iconStyle = { width: "var(--nav-icon)", height: "var(--nav-icon)" };
