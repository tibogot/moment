import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { IntroCells } from "@/components/v2/IntroCells";
import { PhotoHero } from "@/components/v2/PhotoHero";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { heroPhotoUrl } from "@/lib/sanity/image";
import {
  getCoffeePageImages,
  getEventsPageImages,
} from "@/lib/sanity/queries";
import { href } from "@/lib/routes";

/**
 * Test bench (2 December 2026): the coffee page's hero — or the events
 * page's, `?p=events` — with its title rising word by word and its sentence
 * fading in after, the end of the home's reveal without its long intro. The
 * photo is there from the start. Reload to replay. Not linked, not indexed;
 * the bench's links are its own, not a visitor's (test pages are not
 * translated).
 */
export const metadata: Metadata = {
  title: "v2 — hero words",
  robots: { index: false, follow: false },
};

export default async function HeroWords({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const events = (await searchParams).p === "events";
  const [dict, images] = await Promise.all([
    getDictionary(locale),
    events ? getEventsPageImages() : getCoffeePageImages(),
  ]);
  const copy = events ? dict.pageIntro.events : dict.pageIntro.coffee;
  const fallback = events
    ? "/images/anita-austvika.jpg"
    : "/images/moment-coffee-counter.jpg";

  return (
    <>
      <div className="v2">
        <PhotoHero
          signature=""
          lead=""
          image={images.first ? heroPhotoUrl(images.first) : fallback}
          blurDataURL={images.first?.lqip}
          tone="dark"
          frame="cream"
          caption={{ title: copy.heroTitle, text: copy.heroText }}
          rise
        />
        <IntroCells copy={{ headline: copy.introTitle, body: [] }} />
        <p className="text-label px-(--grid-inset) pb-[10svh]">
          <Link
            href={href(locale, events ? "/v2/hero-words" : "/v2/hero-words?p=events")}
            className="underline"
          >
            {events ? "→ Café" : "→ Événements"}
          </Link>
        </p>
      </div>
      <Footer />
    </>
  );
}
