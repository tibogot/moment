import type { Metadata } from "next";
import { FooterCells } from "@/components/v2/FooterCells";
import {
  SystemHero,
  SystemHeroCentred,
  SystemSplit,
} from "@/components/v2/SystemSections";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import eventsImage from "@/public/images/onur-kaya.jpg";

/**
 * Test bench: one grid from the hero to the footer (see SystemSections).
 * The steps ("Commander, pas à pas") and the calendar ("Réserver votre
 * moment") left on 30 November 2026. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — système",
  robots: { index: false, follow: false },
};

export default async function SystemV2({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(toLocale(lang));

  return (
    <>
      <div className="v2">
        {/* The hero not locked to 100svh: the logo centred on the first
            screen, the grid running past the fold. */}
        <SystemHeroCentred />
        {/* The 100svh version, to compare. */}
        <SystemHero services={dict.home.hero.services} />
        <SystemSplit
          title={dict.home.panels.events.title}
          lead={dict.home.panels.events.lead}
          image={eventsImage}
        />
        {/* The same, title only, on one row, the grid closed around it. */}
        <SystemSplit
          title={dict.home.panels.events.title}
          image={eventsImage}
        />
        <FooterCells />
      </div>
    </>
  );
}
