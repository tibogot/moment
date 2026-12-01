import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import ScrollToTop from "@/components/ScrollToTop";
import { InlineScript } from "@/components/InlineScript";
import { LocaleProvider } from "@/components/LocaleProvider";

import { clientDictionary, getDictionary } from "@/lib/i18n/dictionaries";
import { ConsentScripts } from "@/components/ConsentScripts";
import { CookieConsent } from "@/components/CookieConsent";
import { PaletteToggle } from "@/components/PaletteToggle";
import { GridOverlayToggle } from "@/components/v2/GridOverlayToggle";
import { Navbar } from "@/components/Navbar";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { cn } from "@/lib/utils";
import { getAnnouncement } from "@/lib/sanity/queries";
import { getArticlesOrSamples } from "@/lib/news-samples";
import { AboutNavProvider } from "@/components/AboutNavProvider";
import { getSiteDetails } from "@/lib/site-details";
import { SiteDetailsProvider } from "@/components/SiteDetailsProvider";
import { PaymentMethodsProvider } from "@/components/PaymentMethods";
import { getPaymentMethods } from "@/lib/shopify/payments";
import SmoothScroll from "@/components/SmoothScroll";
import { NavCatalogProvider } from "@/components/NavCatalogProvider";
import { NavPhotosProvider } from "@/components/NavPhotosProvider";
import { getNavPhotos } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import { getCollectionLinks } from "@/lib/shopify/collections";
import { SITE_DETAILS } from "@/lib/site";
import { languageAlternates } from "@/lib/seo";
import { isLocale, LOCALES, OG_LOCALE, type Locale } from "@/lib/i18n/config";
import { siteConfig, siteIsIndexable } from "@/lib/site";
import {
  archivoLight,
  archivoLightItalic,
  ownersMedium,
  ownersNarrowBold,
} from "../fonts";
import "../globals.css";

// ?hero=replay forgets that the home's reveal was played this session.
const REVEAL_GUARD = `(function(){try{var d=document.documentElement,k="moment-hero-played";d.classList.add("reveal-js");if(/[?&]hero=replay/.test(location.search))sessionStorage.removeItem(k);if(sessionStorage.getItem(k)==="1")d.classList.add("hero-played")}catch(e){}})()`;
const PALETTE_GUARD = `(function(){try{var p=localStorage.getItem("moment-palette");if(p==="sky")document.documentElement.dataset.palette="sky"}catch(e){}})()`;

/**
 * Every route is three routes. This is what tells Next to build all of
 * them, and — because it sits on the root layout — what supplies the `lang`
 * that each child's own `generateStaticParams` is then run against.
 */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/**
 * Site-wide defaults. Pages override the parts they care about through
 * `pageMetadata` in lib/seo.ts; anything they leave alone falls through to
 * here, so a new route is never shipped without an Open Graph card.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : "fr";
  const { meta } = await getDictionary(locale);
  const { legal } = SITE_DETAILS;

  return {
    // Lets pages declare canonical and Open Graph URLs as plain route paths.
    metadataBase: new URL(siteConfig.url),
    title: {
      default: meta.home.title,
      template: `%s — ${siteConfig.name}`,
    },
    description: meta.home.description,
    applicationName: siteConfig.name,
    creator: siteConfig.name,
    publisher: legal.companyName || siteConfig.name,
    category: "food",
    // Safari turns anything that resembles a phone number into a call link,
    // which mangles prices and order numbers.
    formatDetection: { telephone: false },
    // Tells search engines these three are the same page in three languages,
    // rather than three pages competing with each other.
    alternates: languageAlternates("/", locale),
    openGraph: {
      type: "website",
      title: meta.home.title,
      description: meta.home.description,
      url: siteConfig.url,
      siteName: siteConfig.name,
      locale: OG_LOCALE[locale],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.home.title,
      description: meta.home.description,
    },
    // The meta tag rather than robots.txt is what actually keeps a page out of
    // the index — a disallowed URL that something links to can still be listed,
    // title and all. Until the real domain exists this closes that door too.
    robots: siteIsIndexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            // Let Google use full-size images and untruncated snippets — the
            // default caps both, which costs us the visual slot on recipe and
            // menu queries.
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f8f7f2",
  colorScheme: "light",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;

  // The proxy puts a valid locale on every URL it forwards, but it cannot stop
  // someone typing /de/shop by hand — that would otherwise render the whole
  // site with a language nothing can translate.
  if (!isLocale(lang)) notFound();

  const [
    collections,
    dictionary,
    announcement,
    siteDetails,
    paymentMethods,
    hasNews,
    navPhotos,
  ] = await Promise.all([
    getCollectionLinks(lang),
    getDictionary(lang),
    getAnnouncement(),
    getSiteDetails(),
    getPaymentMethods(),
    // "Actualités" only where this language has an article; on a Sanity
    // error, keep the link rather than hide a section that may be full.
    getArticlesOrSamples(lang).then(
      (articles) => articles.length > 0,
      () => true,
    ),
    getNavPhotos(),
  ]);
  // The menus' photos from the Studio, as URLs (null: the built-in one).
  const navPhotoUrl = (image: SanityImage | null) =>
    image ? urlFor(image).width(1200).auto("format").url() : null;
  const navPhotoUrls = {
    shop: navPhotoUrl(navPhotos.shop),
    aboutFirst: navPhotoUrl(navPhotos.aboutFirst),
    aboutSecond: navPhotoUrl(navPhotos.aboutSecond),
    events: navPhotoUrl(navPhotos.events),
    coffee: navPhotoUrl(navPhotos.coffee),
  };

  /*
   * Titles and handles only. The nav needs the links in the HTML — they are
   * real internal links, and the menu should have its shape before any JS runs
   * — but each collection also carries the products behind its hover preview,
   * and those are several screens of JSON nobody sees until they hover. The
   * provider fills them back in on idle, along with the flat product list the
   * search panel wants. See NavCatalogProvider.
   */
  const navCollections = collections.filter(
    (collection) => collection.handle !== "frontpage",
  );

  return (
    <html
      lang={lang}
      className={`${ownersMedium.variable} ${ownersNarrowBold.variable} ${archivoLight.variable} ${archivoLightItalic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs synchronously while the browser parses the HTML — before the
            first paint and before React hydrates — so TextReveal targets are
            hidden without ever flashing. If JS is off or this fails, the class
            is never set and the copy simply stays visible. */}
        <InlineScript html={REVEAL_GUARD} />
        {/* The palette switch is a review tool for the client, not a feature:
            it goes, with the stored choice it restores, the day the real
            domain does — the same switch that opens the site to Google. */}
        {!siteIsIndexable && <InlineScript html={PALETTE_GUARD} />}
      </head>
      {/* --announcement-h is the bar's height while it is on, 0 otherwise: the
          navbar sits below it and the page starts below both. Set through
          classes, not an inline `style`: React's hydration check compared the
          custom property on <body> as a mismatch even with identical values. */}
      <body
        className={cn(
          "min-h-svh flex flex-col pt-(--announcement-h)",
          announcement
            ? "[--announcement-h:2.25rem]"
            : "[--announcement-h:0px]",
        )}
      >
        {/* First thing a keyboard reaches: past a navbar of six menus. Hidden
            until focused. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:bg-black focus:px-4 focus:py-3 focus:text-label focus:text-cream"
        >
          {dictionary.common.skipToContent}
        </a>
        <LocaleProvider locale={lang} dictionary={clientDictionary(dictionary)}>
          <SiteDetailsProvider details={siteDetails}>
            <AboutNavProvider hasNews={hasNews}>
              <PaymentMethodsProvider methods={paymentMethods}>
                <SmoothScroll>
                  <ScrollToTop />
                  {announcement && (
                    <AnnouncementBar
                      announcement={announcement}
                      locale={lang}
                    />
                  )}
                  <NavCatalogProvider collections={navCollections}>
                    <NavPhotosProvider photos={navPhotoUrls}>
                      <Navbar />
                    </NavPhotosProvider>
                  </NavCatalogProvider>
                  <main id="main" className="relative flex flex-1 flex-col">
                    {children}
                  </main>
                  <CookieConsent />
                  <ConsentScripts />
                  {/* Review shortcuts (Shift + P, Shift + G) — on every page of the
                  temporary address, never on the real domain. */}
                  {!siteIsIndexable && <PaletteToggle />}
                  {!siteIsIndexable && <GridOverlayToggle />}
                </SmoothScroll>
              </PaymentMethodsProvider>
            </AboutNavProvider>
          </SiteDetailsProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
