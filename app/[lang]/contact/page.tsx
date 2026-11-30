import { ContactForm } from "@/components/ContactForm";
import { ContactDetails } from "@/components/ContactDetails";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { CellGrid } from "@/components/v2/CellGrid";
import { PageIntroContent } from "@/components/v2/PageIntroGrid";
import {
  EMPTY_CONTACT_VALUES,
  OCCASIONS,
  type ContactValues,
  type Occasion,
} from "@/lib/contact";
import { toLocale, type Locale, withLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  interpolate,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import { menuEnquiryMessage, resolveMenu } from "@/lib/menus";
import { routes } from "@/lib/routes";
import { getMenuBySlug } from "@/lib/sanity/queries";
import { getDeliveryRules } from "@/lib/shopify/zones";
import { breadcrumbSchema, graph, organizationSchema } from "@/lib/schema";
import { absoluteUrl, fullTitle, localizedMetadata } from "@/lib/seo";
import { getSiteDetails } from "@/lib/site-details";

export const generateMetadata = localizedMetadata("contact", {
  path: routes.contact,
});

type ContactPageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    menu?: string;
    occasion?: string;
    address?: string;
    km?: string;
  }>;
};

/**
 * Reads `?menu=` and `?occasion=` so the menu pages can hand the form its
 * context. Both are resolved here rather than in the client component: the
 * boxes then arrive prefilled in the server-rendered HTML, with no empty first
 * paint and no Suspense boundary around the form.
 *
 * Touching searchParams opts this route out of static rendering. That is the
 * intended trade — it is a form, not a document, and the Sanity read only
 * happens when a menu is actually named.
 */
async function resolvePrefill(
  searchParams: ContactPageProps["searchParams"],
  dict: Dictionary,
  locale: Locale,
): Promise<ContactValues> {
  const { menu: menuSlug, occasion, address, km } = await searchParams;

  const values: ContactValues = { ...EMPTY_CONTACT_VALUES };

  // Sent here by the address panel when a delivery falls outside the zones it
  // can price. The distance is re-parsed rather than trusted: it arrives in a
  // URL the customer can edit, and it is about to be written into an email.
  if (address) {
    const distance = Number(km);
    values.occasion = "Delivery";
    values.message = interpolate(dict.quote.message, {
      address,
      km: Number.isFinite(distance) ? Math.round(distance) : "?",
    });
  }

  if (menuSlug) {
    const menu = await getMenuBySlug(menuSlug);
    if (menu) {
      values.occasion = "Event";
      values.message = menuEnquiryMessage(
        locale,
        dict.menus,
        dict.menuFormats,
        // Resolved into the visitor's language: the message they are about to
        // send should name the menu the way the page they came from named it.
        resolveMenu(menu, locale),
      );
    }
  }

  // Checked against the list rather than trusted: the value is rendered into a
  // radio group and mailed as the subject line.
  if (OCCASIONS.includes(occasion as Occasion)) {
    values.occasion = occasion as Occasion;
  }

  return values;
}

export default async function ContactPage({
  params,
  searchParams,
}: ContactPageProps) {
  // Phone, e-mail, hours and social from the Studio ("Infos pratiques").
  const siteDetails = await getSiteDetails();
  const { lang } = await params;
  const locale = toLocale(lang);
  const dict = await getDictionary(locale);
  const [initialValues, { availability, pickupWindow }] = await Promise.all([
    resolvePrefill(searchParams, dict, locale),
    getDeliveryRules(),
  ]);

  return (
    <>
      <JsonLd
        data={graph(
          {
            "@type": "ContactPage",
            url: absoluteUrl(withLocale(routes.contact, locale)),
            name: fullTitle(dict.nav.contact),
            about: organizationSchema(
              siteDetails,
              dict.meta.contact.description,
            ),
          },
          breadcrumbSchema(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.nav.contact, path: routes.contact },
          ]),
        )}
      />

      {/* On the page's 16 / 12 / 4 grid since 28 November 2026: the framed
          intro, the form and the details (both on the grid too). */}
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
            title={dict.pageIntro.contact.title}
            lead={dict.contact.lead}
          />
        </section>
      </div>

      {/* Joined to the intro (30 November 2026): no rule between them; and
          stacked — the sentence as a title, the steps in a row like the
          FAQ's, the form under them. */}
      <ContactForm
        initialValues={initialValues}
        leadTimeDays={availability.leadTimeDays}
        joined
        stacked
      />

      {/* The form is the primary path, so the standing facts sit under it
          rather than competing with it — but they do have to be *somewhere*.
          Until this block existed, the phone number and the atelier's address
          were on the site only inside the legal notice and a FAQ answer. */}
      <ContactDetails
        t={dict.contact}
        details={siteDetails}
        pickupWindow={pickupWindow}
      />

      <Footer />
    </>
  );
}
