import { adminRequest, isAdminConfigured } from "@/lib/shopify/admin";
import type { Locale } from "@/lib/i18n/config";

/**
 * A newsletter sign-up as a Shopify customer subscribed to email marketing
 * (30 November 2026): the owners send their newsletter with Shopify Email,
 * which writes to exactly that list (Clients → "Abonnés à l'e-mail
 * marketing"), next to their customers and orders.
 *
 * Upserted by email, so someone who already ordered is subscribed rather
 * than duplicated. Their language is kept (Shopify Email can segment on it)
 * and the tag "newsletter-site" says where they signed up. Consent is
 * single opt-in, dated now: the form's button is the visitor's explicit
 * request, which is what the GDPR asks; every Shopify Email message carries
 * the unsubscribe link.
 *
 * Needs the Admin app's `write_customers` scope (with `read_customers`).
 * Throws on any failure — the caller falls back to the kitchen's inbox, so a
 * sign-up is never lost.
 */
export const NEWSLETTER_TAG = "newsletter-site";

export function isShopifyNewsletterConfigured() {
  return isAdminConfigured();
}

type UserError = { field?: string[] | null; message: string };

function failIf(errors: UserError[] | undefined, step: string) {
  if (errors?.length) {
    throw new Error(`${step}: ${errors.map((e) => e.message).join("; ")}`);
  }
}

export async function subscribeInShopify(email: string, locale: Locale) {
  const set = await adminRequest<{
    customerSet: {
      customer: { id: string } | null;
      userErrors: UserError[];
    };
  }>(
    `mutation ($email: String!, $input: CustomerSetInput!) {
      customerSet(identifier: { email: $email }, input: $input) {
        customer { id }
        userErrors { field message }
      }
    }`,
    { email, input: { email, locale } },
  );
  failIf(set.customerSet.userErrors, "customerSet");
  const id = set.customerSet.customer?.id;
  if (!id) throw new Error("customerSet: no customer returned");

  // Added, not set: customerSet would replace the customer's other tags.
  const tags = await adminRequest<{ tagsAdd: { userErrors: UserError[] } }>(
    `mutation ($id: ID!, $tags: [String!]!) {
      tagsAdd(id: $id, tags: $tags) { userErrors { field message } }
    }`,
    { id, tags: [NEWSLETTER_TAG] },
  );
  failIf(tags.tagsAdd.userErrors, "tagsAdd");

  const consent = await adminRequest<{
    customerEmailMarketingConsentUpdate: { userErrors: UserError[] };
  }>(
    `mutation ($input: CustomerEmailMarketingConsentUpdateInput!) {
      customerEmailMarketingConsentUpdate(input: $input) {
        userErrors { field message }
      }
    }`,
    {
      input: {
        customerId: id,
        emailMarketingConsent: {
          marketingState: "SUBSCRIBED",
          marketingOptInLevel: "SINGLE_OPT_IN",
          consentUpdatedAt: new Date().toISOString(),
        },
      },
    },
  );
  failIf(
    consent.customerEmailMarketingConsentUpdate.userErrors,
    "customerEmailMarketingConsentUpdate",
  );
}
