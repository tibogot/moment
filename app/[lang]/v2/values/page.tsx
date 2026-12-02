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
 * it goes on À propos. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — values",
  robots: { index: false, follow: false },
};

export default async function ValuesBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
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
          // Livraison, Événements, Comptoir café, Collaborations.
          hrefs={[routes.faq, routes.events, routes.coffee, routes.collaborations]}
        />
      </div>
      <Footer />
    </>
  );
}
