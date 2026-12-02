import type { Metadata } from "next";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { Footer } from "@/components/Footer";
import { PageShell } from "@/components/v2/PageShell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes, signInHref } from "@/lib/routes";

/**
 * Test bench (2 December 2026): the sign-in page with its two accounts as
 * two framed cards on the grid, the same height, the button at the foot of
 * each — the half-empty page and the two bare columns were what read as
 * unfinished. The real page (/signin) is unchanged. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — signin",
  robots: { index: false, follow: false },
};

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

const CTA =
  "group inline-block border border-sky bg-sky px-3 py-2.5 cta-slide";

export default async function SignInBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const t = (await getDictionary(locale)).signIn;

  return (
    <>
      <PageShell title={t.title}>
        <div className="col-[2/-2] grid min-w-0 pb-[10svh] md:grid-cols-2">
          {/* Each card a box inset by the cell padding, as the site's cards. */}
          <div className="p-(--v2-pad)">
            <section className="flex h-full flex-col border border-sky p-(--v2-pad) md:min-h-[calc(var(--s-cell-h)*3)]">
              <h2 className="text-heading">{t.personalTitle}</h2>
              <p className="text-body mt-4 max-w-[38ch]">{t.personalBody}</p>
              <div className="mt-auto pt-[5svh]">
                <a href={signInHref(locale)} className={CTA}>
                  <span className="text-button inline-flex items-center gap-2">
                    {t.personalCta}
                    <Arrow />
                  </span>
                </a>
              </div>
            </section>
          </div>
          <div className="p-(--v2-pad)">
            <section className="flex h-full flex-col border border-sky p-(--v2-pad) md:min-h-[calc(var(--s-cell-h)*3)]">
              <h2 className="text-heading">{t.proTitle}</h2>
              <p className="text-body mt-4 max-w-[38ch]">{t.proBody}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-[5svh]">
                <a href={signInHref(locale)} className={CTA}>
                  <span className="text-button inline-flex items-center gap-2">
                    {t.proCta}
                    <Arrow />
                  </span>
                </a>
                <p className="text-body-small">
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
      </PageShell>
      <Footer />
    </>
  );
}
