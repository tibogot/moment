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
 * page's, `?p=events` — with its caption animated, two ways to compare:
 * the title rising word by word, the end of the home's reveal (default), or
 * the site's sky block reveal, `?style=blocks`. The photo is there from the
 * start. Reload to replay. Not linked, not indexed; the bench's links are
 * its own, not a visitor's (test pages are not translated).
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
  searchParams: Promise<{ p?: string; style?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const query = await searchParams;
  const events = query.p === "events";
  const blocks = query.style === "blocks";
  /** The bench's own links: the other page, the other style. */
  const link = (toEvents: boolean, toBlocks: boolean) => {
    const search = new URLSearchParams();
    if (toEvents) search.set("p", "events");
    if (toBlocks) search.set("style", "blocks");
    const qs = search.toString();
    return href(locale, `/v2/hero-words${qs ? `?${qs}` : ""}`);
  };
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
          reveal={blocks ? "blocks" : "words"}
        />
        <IntroCells copy={{ headline: copy.introTitle, body: [] }} />
        <p className="text-label flex gap-8 px-(--grid-inset) pb-[10svh]">
          <Link href={link(!events, blocks)} className="underline">
            {events ? "→ Café" : "→ Événements"}
          </Link>
          <Link href={link(events, !blocks)} className="underline">
            {blocks ? "→ Mots qui montent" : "→ Blocs"}
          </Link>
        </p>
      </div>
      <Footer />
    </>
  );
}
