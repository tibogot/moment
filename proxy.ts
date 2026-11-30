import { NextResponse, type NextRequest } from "next/server";
import {
  CART_COOKIE_NAME,
  CART_MARKER_COOKIE,
  cartMarkerOptions,
} from "@/lib/cart-cookie";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  localeFromPath,
} from "@/lib/i18n/config";

/**
 * Puts a language on every URL that does not already have one.
 *
 * This is `proxy.ts`, not `middleware.ts`: the middleware convention is
 * deprecated in this version of Next and renamed to proxy. Most i18n libraries
 * and every tutorial still document the old name.
 *
 * Deliberately *not* content negotiation. The obvious implementation reads
 * `Accept-Language` and redirects accordingly, and it is what the Next guide
 * shows, but it is a bad trade for a site that wants to be found: Googlebot
 * crawls with `en-US`, so it would only ever be shown the English site, and the
 * French pages — the ones this business actually ranks on — would go unindexed.
 * A visitor whose browser is set to Dutch is one click from Dutch. A page
 * Google never sees is not one click from anything.
 *
 * So: everything lands on French unless the URL says otherwise, with one
 * exception below.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (localeFromPath(pathname)) {
    const response = NextResponse.next();
    // A cart created before the marker cookie existed would otherwise show an
    // empty badge until the visitor opened the cart. See lib/cart-cookie.ts.
    if (
      request.cookies.has(CART_COOKIE_NAME) &&
      !request.cookies.has(CART_MARKER_COOKIE)
    ) {
      const marker = cartMarkerOptions();
      response.cookies.set(marker.name, "1", marker);
    }
    return response;
  }

  // A path with a file extension that is not one of the site's files
  // (/nope.html, /old/page.php): the second matcher below lets only those
  // through. Without a language, the first segment was read as one
  // ("nope.html"), the locale layout refused it, and Next showed its bare
  // default 404 instead of the site's (30 November 2026). Rewritten — not
  // redirected — under the default language, it reaches the catch-all and
  // answers with the designed 404, navbar included, at the same address and
  // with a 404 status.
  if (/\.[^/]+$/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
    return NextResponse.rewrite(url);
  }

  // The only place a preference is honoured is the bare domain, and only from
  // a cookie this site set itself when the visitor used the switcher. A
  // crawler has no cookie and therefore always sees French here, which is the
  // property that makes this safe.
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale =
    pathname === "/" && isLocale(remembered) ? remembered : DEFAULT_LOCALE;

  // Everything else keeps its path and gains a prefix, so the URLs this site
  // shipped with — /shop, /cart — still resolve instead of 404ing.
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  url.search = search;

  // Permanent for a real path (/shop is /fr/shop for good), so search engines
  // pass its links on to the prefixed URL; temporary for "/", whose target
  // depends on the visitor's remembered language.
  return NextResponse.redirect(url, pathname === "/" ? 307 : 308);
}

export const config = {
  /**
   * Skips Next's internals and anything with a file extension. The negative
   * lookahead is doing the real work: without it the redirect would also catch
   * /api/cart, every image, and the metadata routes that must stay unprefixed
   * because search engines and browsers look for them at fixed paths.
   *
   * `studio` is in there for the same reason: the Sanity Studio has its own
   * routing and its own language handling, and a /fr prefix in front of it
   * means it never mounts at all.
   */
  matcher: [
    "/((?!_next|api|studio|.*\\..*|opengraph-image|icon|robots\\.txt|sitemap\\.xml).*)",
    // Paths with an extension that are not the site's own files: the public
    // folders (images, brand) and the metadata routes stay out.
    "/((?!_next|api|studio|images/|brand/|opengraph-image|icon|apple-icon|favicon|robots\\.txt|sitemap\\.xml|manifest|\\.well-known).*\\..*)",
  ],
};
