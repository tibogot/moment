import type { Metadata } from "next";
import { AboutCta } from "@/components/AboutCta";
import { AboutFacts } from "@/components/AboutFacts";
import { AboutHero } from "@/components/AboutHero";
import { AboutIntro } from "@/components/AboutIntro";
import { AboutPrinciples } from "@/components/AboutPrinciples";
import { AboutStatement } from "@/components/AboutStatement";
import { AboutTeam } from "@/components/AboutTeam";
import { AboutValuesSection } from "@/components/AboutValuesSection";
import { Footer } from "@/components/Footer";
import { FullBleedImageSection } from "@/components/FullBleedImageSection";
import { GridSection } from "@/components/GridSection";
import { ParallaxImage } from "@/components/ParallaxImage";
import { SplitImageSection } from "@/components/SplitImageSection";
import { StickyTitleSection } from "@/components/StickyTitleSection";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

/**
 * Test bench (30 November 2026): the À propos page as it was before it moved
 * onto the 16-cell grid (commit 8285c89, 28 November 2026) — its own hero,
 * the parallax photographs, the sticky story, the values' blue cards
 * scrolling past a sticky title, the full-bleed photograph. To compare with
 * the live page; the text is today's dictionary. Not linked, not indexed,
 * no structured data.
 */
export const metadata: Metadata = {
  title: "v2 — À propos (old)",
  robots: { index: false, follow: false },
};

export default async function OldAboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(toLocale(lang));
  const about = dict.about;
  return (
    <>

      <AboutHero copy={about.hero} />
      <AboutIntro copy={about.intro} />

      {/* Tall photograph held to the page spines — margin to margin, not edge
          to edge — so the grid continues through rather than cutting across. */}
      <GridSection>
        <div className="relative col-start-2 col-end-5 h-[70svh] overflow-hidden md:col-end-9 md:h-svh">
          <ParallaxImage
            src="/images/onur-kaya.jpg"
            alt=""
            sizes="90vw"
            className="absolute inset-0"
          />
        </div>
      </GridSection>

      <AboutStatement headline={about.statement.headline} />

      {/* The owners' order (27 November 2026): why Moment, the parentheses,
          "c'est de cette idée qu'est né ( moment )", then their values. */}
      <StickyTitleSection
        label={about.story.label}
        title={about.story.title}
        body={about.story.body}
        src="/images/anita-austvika.jpg"
      />

      <AboutPrinciples copy={about.principles} />

      {/* What Moment does, in the owners' own sentences. */}
      <AboutValuesSection copy={about.values} />

      {/* The accordion ("Cuisiné le matin même"…) left on 27 November 2026:
          its claims were placeholders, and the owners' text document says
          the same things in the sections around it. */}

      {/* Mirror of the home page's split blocks, flipped: the large image sits
          on the right half here, with the smaller one answering on the left. */}
      <SplitImageSection
        src="/images/nicole-herrero.jpg"
        alt=""
        colStart={4}
        colSpan={3}
        mobile={{
          rows: 5,
          colStart: 1,
          colSpan: 5,
          rowStart: 1,
          rowSpan: 4,
        }}
      />
      <SplitImageSection
        src="/images/dan-smedley.jpg"
        alt=""
        colStart={1}
        colSpan={2}
        rowStart={1}
        rowSpan={2}
        mobile={{
          rows: 4,
          colStart: 1,
          colSpan: 4,
          rowStart: 1,
          rowSpan: 3,
        }}
        continueGrid
        fullBleedBottom
      />

      {/* "Approvisionnement" left on 27 November 2026: it named suppliers the
          owners never mentioned. Their values (below the story) say what is
          true: organic where possible, local suppliers, artisan bakeries. */}

      {/* Full-height breath before the practical half of the page. */}
      <FullBleedImageSection src="/images/svitlana.jpg" />

      <AboutTeam copy={about.team} />
      <AboutFacts copy={about.facts} />
      <AboutCta copy={about.cta} />
      <Footer />
    </>
  );
}
