import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import {
  NotFoundCells,
  NotFoundCellsFit,
  NotFoundPixels,
  NotFoundScatter,
} from "@/components/v2/NotFoundCells";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Test bench: the 404 on the 16 / 12 / 4 grid, one version at a time
 * (30 November 2026 — stacked, the grid ran on from one to the next and
 * the screens could not be told apart). `?v=1` to `?v=7`, picked from the
 * numbers fixed at the foot of the screen; each is shown as the real page
 * would be, one screen then the footer.
 *
 *   1  the number drawn in filled cells (NotFoundPixels)
 *   2  each digit in its own 2 × 2 block (NotFoundCells split)
 *   3  "404" in one block of 4 × 2 cells (NotFoundCells)
 *   4  "404" as a pattern over the screen (NotFoundScatter)
 *   5  the same, the grid to the screen's edges (NotFoundScatter fullBleed)
 *   6  2 on whole rows, none cut by the bands (NotFoundCellsFit split)
 *   7  3 on whole rows (NotFoundCellsFit)
 *
 * Not linked, not indexed. The live 404 is NotFoundGrid.
 */
export const metadata: Metadata = {
  title: "v2 — 404",
  robots: { index: false, follow: false },
};

const VERSIONS = 7;

export default async function NotFoundV2({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ v?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const { v } = await searchParams;
  const dict = await getDictionary(locale);
  const copy = dict.common.notFound;
  const version = Math.min(Math.max(Number(v) || 1, 1), VERSIONS);

  return (
    <>
      <div className="v2">
        {version === 1 && <NotFoundPixels copy={copy} />}
        {version === 2 && <NotFoundCells copy={copy} split />}
        {version === 3 && <NotFoundCells copy={copy} />}
        {version === 4 && <NotFoundScatter copy={copy} />}
        {version === 5 && <NotFoundScatter copy={copy} fullBleed />}
        {version === 6 && <NotFoundCellsFit copy={copy} split />}
        {version === 7 && <NotFoundCellsFit copy={copy} />}
      </div>
      <Footer />

      {/* The switcher: the versions' numbers, fixed at the foot of the
          screen, over the page rather than in it, so each version keeps
          its exact screen. */}
      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 border border-sky bg-cream">
        {Array.from({ length: VERSIONS }, (_, index) => index + 1).map(
          (number) => (
            <Link
              key={number}
              href={`${href(locale, "/v2/404")}?v=${number}`}
              aria-current={number === version ? "page" : undefined}
              className={cn(
                "text-button flex h-10 w-10 items-center justify-center border-sky not-last:border-r",
                number === version ? "bg-sky" : "hover:bg-sky/30",
              )}
            >
              {number}
            </Link>
          ),
        )}
      </nav>
    </>
  );
}
