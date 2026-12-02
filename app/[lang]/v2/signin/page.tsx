import type { Metadata } from "next";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { Footer } from "@/components/Footer";
import { PageShell } from "@/components/v2/PageShell";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { routes, signInHref } from "@/lib/routes";

/**
 * Test bench (2 December 2026): the sign-in page with its two accounts as
 * two framed cards on the grid, the same height — the half-empty page and
 * the two bare columns were what read as unfinished. Each whole card is the
 * link (the designer: simpler than aiming at a button); « Se connecter → »
 * stays at its foot as the cue, and fills sky on hover. The real page
 * (/signin) is unchanged. Not linked, not indexed.
 *
 * The pro card holds a second link (open a pro account): a link cannot sit
 * inside another, so the card's link is stretched over the card by an
 * `::after` layer and that second link is raised above it.
 */
export const metadata: Metadata = {
  title: "v2 — signin",
  robots: { index: false, follow: false },
};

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
          <div className="p-(--v2-pad)">
            {/* The whole card is the link. */}
            <a href={signInHref(locale)} className={CARD}>
              <h2 className="text-heading">{t.personalTitle}</h2>
              <p className="text-body mt-4 max-w-[38ch]">{t.personalBody}</p>
              <div className="mt-auto pt-[5svh]">
                <span className={CUE}>
                  {t.personalCta}
                  <Arrow />
                </span>
              </div>
            </a>
          </div>
          <div className="p-(--v2-pad)">
            <section className={CARD}>
              <h2 className="text-heading">
                {/* The card's link, stretched over the whole card. */}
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
      </PageShell>
      <Footer />
    </>
  );
}
