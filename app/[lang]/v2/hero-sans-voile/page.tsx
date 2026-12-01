import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { IntroCells } from "@/components/v2/IntroCells";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pick } from "@/lib/sanity/locale";
import { urlFor } from "@/lib/sanity/image";
import { getHomePageImages } from "@/lib/sanity/queries";
import heroImage from "@/public/images/moment-table.jpg";

/**
 * Test bench for Ononto (1 December 2026): the home hero without its dark
 * veil — the photo at its own light, the white words straight on it — with
 * the words rising slower than the page on scroll (the slow hero's parallax),
 * and the home's intro under it to scroll into. The home's own photo and
 * words from the Studio. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — hero sans voile",
  robots: { index: false, follow: false },
};

export default async function HeroWithoutVeil({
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
          veil={false}
          frame="cream"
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
        <IntroCells
          copy={{
            headline: home.heroPhoto.intro,
            body: home.heroPhoto.introBody,
          }}
        />
      </div>
      <Footer />
    </>
  );
}
