import { redirect } from "next/navigation";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { Footer } from "@/components/Footer";
import { MonogramPatternSection } from "@/components/v2/MonogramPatternSection";
import { PageShell } from "@/components/v2/PageShell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { href, routes, signInHref } from "@/lib/routes";
import { localizedMetadata } from "@/lib/seo";
import { isCustomerAccountConfigured } from "@/lib/shopify/customer-account/config";
import { isCustomerLoggedIn } from "@/lib/shopify/customer-account/session";

export const generateMetadata = localizedMetadata("signin", {
  path: routes.signIn,
  noindex: true,
});

type SignInPageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
};

/**
 * The cards (2 December 2026, the designer, from /v2/signin): two framed
 * boxes on the grid, the same height; each whole card is the link, the
 * button kept at its foot as the cue, the card filling sky on hover. `<a>`
 * rather than Link for the OAuth handoff: it leaves the app for Shopify's
 * hosted login, and a client navigation cannot.
 */
const CARD =
  "group relative flex h-full flex-col border border-sky p-(--v2-pad) transition-colors duration-500 hover:bg-sky md:min-h-[calc(var(--s-cell-h)*3)]";
/** The cue at the card's foot: the button's look, not a second link. */
const CUE =
  "text-button inline-flex items-center gap-2 border border-sky bg-sky px-3 py-2.5 transition-colors duration-500 group-hover:bg-cream";

function Arrow() {
  return (
    <span
      className="transition-transform duration-500 group-hover:translate-x-1.5"
      aria-hidden
    >
      &rarr;
    </span>
  );
}

/**
 * Two doors onto one account system.
 *
 * Personal and professional customers sign in through exactly the same Shopify
 * OAuth — what differs is what the account shows them afterwards, which is
 * decided by a `pro` tag on the Shopify customer. The split here is a wayfinding
 * device, not two systems: a company arriving to order lunch should not have to
 * guess whether the personal login is meant for them.
 *
 * Both are links out rather than forms. Shopify's customer accounts host the
 * login page themselves, so there is no password box to put on this page even
 * if we wanted one — see buildAuthorizationUrl.
 */
export default async function SignInPage({
  params,
  searchParams,
}: SignInPageProps) {
  const { lang } = await params;
  const { error } = await searchParams;
  const locale = toLocale(lang);

  if (await isCustomerLoggedIn()) redirect(href(locale, routes.account));

  const dict = await getDictionary(locale);
  const t = dict.signIn;
  const configured = isCustomerAccountConfigured();

  return (
    <>
      <PageShell title={t.title}>
        <div className="col-[2/-2] min-w-0 px-(--v2-pad)">
          {error === "auth_failed" && (
            <p role="alert" className="text-body-small mb-8">
              {t.failed}
            </p>
          )}

          {configured ? (
            <div className="-mx-(--v2-pad) grid md:grid-cols-2">
              <div className="p-(--v2-pad)">
                <a href={signInHref(locale)} className={CARD}>
                  <h2 className="text-heading">{t.personalTitle}</h2>
                  <p className="text-body mt-4 max-w-[38ch]">
                    {t.personalBody}
                  </p>
                  <div className="mt-auto pt-[5svh]">
                    <span className={CUE}>
                      {t.personalCta}
                      <Arrow />
                    </span>
                  </div>
                </a>
              </div>
              <div className="p-(--v2-pad)">
                {/* The same OAuth: an approved company is a Shopify customer
                    like any other; the tag is what changes their account.
                    This card holds a second link (open a pro account), and
                    a link cannot sit inside another: the card's link is
                    stretched over it (::after), the second raised above. */}
                <section className={CARD}>
                  <h2 className="text-heading">
                    <a
                      href={signInHref(locale)}
                      className="after:absolute after:inset-0 after:content-['']"
                    >
                      {t.proTitle}
                    </a>
                  </h2>
                  <p className="text-body mt-4 max-w-[38ch]">{t.proBody}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-[5svh]">
                    <span aria-hidden className={CUE}>
                      {t.proCta}
                      <Arrow />
                    </span>
                    <p className="text-body-small relative z-1">
                      {t.proNew}{" "}
                      <Link
                        href={routes.proAccount}
                        className="underline underline-offset-4 transition-opacity hover:opacity-60"
                      >
                        {t.proNewCta}
                      </Link>
                    </p>
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <p className="text-body-small">{t.notConfigured}</p>
          )}
        </div>
      </PageShell>

      {/* Rond Carré's tissue paper before the footer (2 December 2026, the
          designer), as the band on the home. */}
      <div className="v2">
        <MonogramPatternSection grid="site" rows={12} bands={false} boxed />
      </div>

      <Footer />
    </>
  );
}
