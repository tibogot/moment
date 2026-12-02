import { FooterCells } from "@/components/v2/FooterCells";
import { FooterOpen } from "@/components/v2/FooterOpen";

/**
 * Which footer the site shows (1 December 2026):
 *
 * - "open" — FooterOpen in cream (version 2 of /v2/footer): only the frame
 *   drawn, the owners' question with "Nous contacter" beside the newsletter,
 *   the four columns, a small logotype, the small print in the bottom band.
 * - "cells" — FooterCells, the cell footer from 24 November 2026 (version 3
 *   of /v2/footer), kept in case.
 */
const SITE_FOOTER: "open" | "cells" = "open";

/**
 * The open footer's colour: "sky", cream lines on sky, since 2 December 2026
 * (asked for by the client, kept by the designer the same day); "cream" was
 * the footer until then.
 */
const FOOTER_TONE: "sky" | "cream" = "sky";

/**
 * The site footer: `components/v2/FooterCells.tsx` since 24 November 2026,
 * on the 16 / 12 / 4 grid of /v2/systeme. The `.v2` wrapper is what defines
 * its grid (globals.css), so it works under any page, v2 or not.
 *
 * Kept, not used by the site: `components/v2/FooterGrid.tsx` (the footer
 * from 15 to 24 November, still at the bottom of /v1) and `FooterV1`
 * (for its flip hover effect; its comparison page /v2/footer was deleted on
 * 30 November 2026).
 */
export function Footer() {
  return (
    <div className="v2">
      {SITE_FOOTER === "open" ? <FooterOpen tone={FOOTER_TONE} /> : <FooterCells />}
    </div>
  );
}
