import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pick } from "@/lib/sanity/locale";
import { urlFor } from "@/lib/sanity/image";
import { getHomePageImages } from "@/lib/sanity/queries";
import heroImage from "@/public/images/moment-table.jpg";

/**
 * Test bench: the home hero with its words in a cream block (30 November
 * 2026, the designer's idea): black type on cream, a sky rule, the photo at
 * its own light — no veil, no darkening. The home's own photo and words from
 * the Studio, so it compares one to one with the live hero. Not linked,
 * not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — hero box",
  robots: { index: false, follow: false },
};

export default async function HeroBoxBench({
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

  return (
    <>
      <div className="v2">
        <PhotoHero
          boxed
          signature={images.heroHeadline?.trim() || home.heroPhoto.headline}
          lead={
            pick(images.heroLead ?? undefined, locale)?.trim() ||
            home.heroPhoto.lead
          }
          image={
            images.hero
              ? urlFor(images.hero).width(2400).auto("format").url()
              : heroImage
          }
          blurDataURL={images.hero?.lqip}
        />
      </div>
      <Footer />
    </>
  );
}
