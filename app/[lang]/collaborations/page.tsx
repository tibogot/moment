import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { CellGrid } from "@/components/v2/CellGrid";
import { PageIntroContent } from "@/components/v2/PageIntroGrid";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { getDeliveryAvailability } from "@/lib/shopify/delivery";

export const generateMetadata = localizedMetadata("collaborations", {
  path: routes.collaborations,
});

/**
 * For venues that want to stock Moment products — the owners' "Collaborations"
 * tab, with their own introduction as the lead.
 *
 * Deliberately its own page rather than a tab of /pro. The two audiences do
 * not overlap: /pro is a company opening an account to order catering for its
 * staff, this is a café or a deli asking to resell. Different questions,
 * different follow-up, and a visitor should never have to work out which half
 * of a shared form is theirs. Same pipeline underneath — the request lands in
 * the same inbox, with its kind in the subject line.
 */
export default async function CollaborationsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const [dict, availability] = await Promise.all([
    getDictionary(toLocale(lang)),
    getDeliveryAvailability(),
  ]);

  return (
    <>
      {/* The owners' "Bouton → Devenir partenaire", then the form. */}
      {/* On the page's 16 / 12 / 4 grid since 28 November 2026: the framed
          intro, then the form (ContactForm, on the grid too). */}
      <div className="v2">
        <section
          className="relative w-full bg-cream"
          style={{ paddingTop: "var(--grid-band)" }}
        >
          <CellGrid
            lineClassName="bg-sky"
            subdivide={2}
            cells={false}
            readout={false}
            bottomBand="0px"
          />
          <PageIntroContent
            title={dict.partner.title}
            lead={dict.partner.lead}
            // No "Devenir partenaire" button since 1 December 2026: the form
            // is right under the lead, the button only scrolled to it.
            // As the shop (30 November 2026): half the space above the title,
            // the lead on the left under it.
            leadSide="left"
            top="tight"
          />
        </section>
      </div>

      <div id="devenir-partenaire" className="scroll-mt-(--grid-band)">
        <ContactForm
          variant="partner"
          // As the contact page (1 December 2026): the heading across the
          // grid, the steps in a row as the FAQ's, the form full width.
          joined
          stacked
          leadTimeDays={availability.leadTimeDays}
        />
      </div>

      <Footer />
    </>
  );
}
