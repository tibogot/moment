import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ValuesCells } from "@/components/v2/AboutCells";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import valuesImage from "@/public/images/moment-salads-crate.jpg";

/**
 * Test bench (2 December 2026): À propos's « Ce que nous faisons » with its
 * cards in two staggered columns, numbered, each a link to its page — before
 * it goes on À propos; `?c=1` adds option C, a clearer left. Not linked,
 * not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — values",
  robots: { index: false, follow: false },
};

export default async function ValuesBench({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ c?: string }>;
}) {
  const locale = toLocale((await params).lang);
  // ?c=1: option C too, the clearer left.
  const tidy = (await searchParams).c === "1";
  const dict = await getDictionary(locale);
  const values = dict.about.values;

  return (
    <>
      <div className="v2" style={{ paddingTop: "var(--grid-band)" }}>
        <ValuesCells
          label={values.label}
          lead={values.lead}
          aside={values.aside}
          items={values.cards}
          image={valuesImage}
          staggered
          tidyLeft={tidy}
          // Livraison, Événements, Comptoir café, Collaborations.
          hrefs={[routes.faq, routes.events, routes.coffee, routes.collaborations]}
        />
      </div>
      <Footer />
    </>
  );
}
