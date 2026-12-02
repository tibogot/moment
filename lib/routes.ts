import { stripLocale, withLocale, type Locale } from "@/lib/i18n/config";

/**
 * The routes below are language-agnostic: `/shop`, not `/fr/shop`. They are the
 * shape the sitemap, the metadata and the hreflang alternates all want, because
 * each of those has to talk about the same page in three languages.
 *
 * Anything rendered into an `href` has to go through `href()` instead. A bare
 * `/shop` still resolves — the proxy prefixes it — but at the cost of a
 * redirect on every single navigation, which is a real tax on a site whose
 * whole feel is quick transitions.
 */
export function href(locale: Locale, path: string) {
  return withLocale(path, locale);
}

/**
 * The Shopify sign-in, told where to come back to.
 *
 * The API routes sit outside `app/[lang]` and have no language of their own, so
 * without this a Dutch customer came back from Shopify to `/account`, which the
 * proxy sends to French. The return path carries the language, and the auth
 * routes read it back out when they need to redirect anywhere else.
 */
export function signInHref(locale: Locale) {
  return `/api/auth/login?return_to=${encodeURIComponent(href(locale, "/account"))}`;
}

/**
 * Through the one place that can save a refreshed login, then back to `path`.
 * With `reset`, the session is dropped instead — see /api/auth/refresh.
 */
export function refreshSessionHref(
  locale: Locale,
  path: string,
  { reset = false } = {},
) {
  const returnTo = encodeURIComponent(href(locale, path));
  return `/api/auth/refresh?return_to=${returnTo}${reset ? "&reset=1" : ""}`;
}

/** Sign-out, carrying the language so the home page after it is in the same one. */
export function signOutHref(locale: Locale) {
  return `/api/auth/logout?lang=${locale}`;
}

export const routes = {
  home: "/",
  shop: "/shop",
  collections: "/collections",
  events: "/events",
  coffee: "/coffee",
  about: "/about",
  faq: "/faq",
  proAccount: "/pro",
  findUs: "/find-us",
  collaborations: "/collaborations",
  contact: "/contact",
  news: "/news",
  cart: "/cart",
  account: "/account",
  signIn: "/signin",
  authLogin: "/api/auth/login",
  authLogout: "/api/auth/logout",
  /** Belgian legal pages — copy is stubbed until final review. */
  legal: "/legal",
  privacy: "/privacy",
  cookies: "/cookies",
  terms: "/terms",
  shipping: "/shipping",
  product: (handle: string) => `/products/${handle}`,
  collection: (handle: string) => `/collections/${handle}`,
  newsArticle: (slug: string) => `/news/${slug}`,
} as const;

/**
 * The links that appear in the navbar and the mobile menu, in order.
 *
 * `key` rather than a label: the wording lives in the dictionaries under
 * `nav`, and the type ties the two together, so adding an entry here without
 * translating it is a compile error rather than an English word on a Dutch
 * page.
 */
export const mainNav = [
  // The two menus open on hover and are links too (28 November 2026): a
  // click goes to the shop / the story, as one expects of the bar's words.
  { key: "shop", menu: "shop" as const, href: routes.shop },
  { key: "events", href: routes.events },
  { key: "coffee", href: routes.coffee },
  // In place of Menus since 27 November 2026: the owners dropped the catering
  // menus and asked for the venue partnerships here instead. The /menus pages
  // redirect to /events (next.config.ts); their code was removed on 29
  // November 2026, the Studio data is kept. Last of the left since 2
  // December 2026 (the designer): the three services stay together first.
  { key: "collaborations", href: routes.collaborations },
  // On the right since 2 December 2026 (the designer), beside "Où nous
  // trouver": what Moment offers on the left, the house on the right, and
  // the bar balanced round the logo.
  { key: "about", menu: "about" as const, href: routes.about, side: "right" as const },
  // In place of Contact since 27 November 2026, as the owners asked: Contact
  // moved under About ("Nous contacter"), and the map of where to buy their
  // products takes its place here. On desktop it sits on the right, with the
  // tools (search, account, cart) — "find a shop" is one of them, and it frees
  // the left half; the phone menu lists it with the others.
  { key: "findUs", href: routes.findUs, side: "right" as const },
] as const;

/** The two nav entries that open a panel on hover (and link on click). */
export type NavMenuKey = "shop" | "about" | "events";

/**
 * What sits behind "Événements" in the bar's cell layout (30 November
 * 2026): the catering and events page, and the Comptoir café — an event
 * service too, booked on a quote. Labels in `dict.eventsNav`.
 */
export const eventsNav = [
  { key: "events", href: routes.events },
  { key: "coffee", href: routes.coffee },
] as const;

/**
 * What sits behind "About".
 *
 * Contact lives here since 27 November 2026, as "Nous contacter": the owners'
 * choice. It stays one click from every page anyway — the footer's "Contactez-
 * nous" band, the footer links, and the quote links in the cart.
 */
export const aboutNav = [
  // The owners' three tabs (27 November 2026), in their order, then News,
  // which only shows in a language that has an article (AboutNavProvider).
  { key: "story", href: routes.about },
  { key: "faq", href: routes.faq },
  { key: "contact", href: routes.contact },
  { key: "news", href: routes.news },
] as const;

/** Footer legal strip — required for a Belgian ecommerce site. */
export const legalNav = [
  { key: "legal", href: routes.legal },
  { key: "privacy", href: routes.privacy },
  { key: "cookies", href: routes.cookies },
  { key: "terms", href: routes.terms },
  { key: "shipping", href: routes.shipping },
] as const;

/**
 * Where the language switcher should send someone reading this path.
 *
 * Almost always the same page in the other language — menus carry their three
 * languages in one document, and products and collections share a Shopify
 * handle across all of them, so swapping the prefix lands on a real page.
 *
 * Articles are the exception, and it is a modelling decision rather than an
 * oversight: long-form gets one document per language, so a French article and
 * its Dutch counterpart are two documents with two different slugs, and nothing
 * yet connects them. Swapping the prefix on an article URL produces a 404 every
 * time. Until a translation reference exists the honest answer is the news
 * index in the language asked for — we do not know where the translation is, or
 * whether it was ever written.
 *
 * When that reference lands, this is where the real slug lookup replaces the
 * fallback. See docs/dev-notes.md.
 */
export function translatedPath(pathname: string, locale: Locale) {
  const path = stripLocale(pathname);
  const isArticle = path.startsWith(`${routes.news}/`);

  return withLocale(isArticle ? routes.news : path, locale);
}
