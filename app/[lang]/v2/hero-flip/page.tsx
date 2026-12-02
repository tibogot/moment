import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FlipHeroBench } from "@/components/v2/FlipHeroBench";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pick } from "@/lib/sanity/locale";
import { urlFor } from "@/lib/sanity/image";
import { getHomePageImages } from "@/lib/sanity/queries";
import heroImage from "@/public/images/moment-table.jpg";
import sweetPotsImage from "@/public/images/moment-sweet-pots.jpg";
import sandwichesImage from "@/public/images/moment-sandwiches.jpg";
import coffeeImage from "@/public/images/moment-coffee-counter.jpg";
import saladsImage from "@/public/images/moment-salads-crate.jpg";

/**
 * Test bench: a Flip reveal for the home hero (1 December 2026). The grid
 * draws itself as a calendar, five of Moment's photographs open in its
 * cells, then the centre one grows to the full hero and the words rise.
 * The home's photo and words from the Studio. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — hero flip",
  robots: { index: false, follow: false },
};

export default async function HeroFlipBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, images] = await Promise.all([
    getDictionary(locale),
    getHomePageImages(),
  ]);
  const home = dict.home;
  const lead =
    pick(images.heroLead ?? undefined, locale)?.trim() || home.heroPhoto.lead;

  return (
    <>
      <div className="v2">
        <FlipHeroBench
          main={
            images.hero
              ? urlFor(images.hero).width(2400).auto("format").url()
              : heroImage
          }
          photos={[sweetPotsImage, sandwichesImage, coffeeImage, saladsImage]}
          words={lead
            .split(/\s*[·•|]\s*/)
            .map((word) => word.trim())
            .filter(Boolean)}
          signature={images.heroHeadline?.trim() || home.heroPhoto.headline}
          // The parallax trial (2 December 2026), before the home.
          parallax
        />
      </div>
      <Footer />
    </>
  );
}
