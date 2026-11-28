import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";

/**
 * An article's date in the page's language — "20 novembre 2026",
 * "20 november 2026", "20 November 2026". Was always English until 28
 * November 2026.
 */
export function formatArticleDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Brussels",
  }).format(new Date(value));
}
