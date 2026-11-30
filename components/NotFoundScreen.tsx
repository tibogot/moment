import { Footer } from "@/components/Footer";
import { NotFoundCellsFit } from "@/components/v2/NotFoundCells";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/**
 * The 404 screen, shared by the per-language boundary
 * (`app/[lang]/not-found.tsx`) and the global one (`app/global-not-found.tsx`).
 *
 * Takes its copy as a prop rather than reading context: the global boundary
 * renders outside the locale layout and has to hand the dictionary in itself.
 *
 * The design (30 November 2026, version 2 of the /v2/404 test bench): on the
 * site's 16 / 12 / 4 grid, each digit in its own 2 × 2 block in the middle of
 * the screen, on whole rows — see `NotFoundCellsFit` in
 * `components/v2/NotFoundCells.tsx`. It replaced NotFoundGrid, still on the
 * first v2 grid (8 / 6 / 4). The `.v2` wrapper is what defines the grid
 * (globals.css). The footer follows it as on every page: it also makes
 * the page scroll, so the scrollbar gutter holds a scrollbar rather than an
 * empty strip.
 */
export function NotFoundScreen({
  copy,
}: {
  copy: Dictionary["common"]["notFound"];
}) {
  return (
    <>
      <div className="v2">
        <NotFoundCellsFit copy={copy} split />
      </div>
      <Footer />
    </>
  );
}
