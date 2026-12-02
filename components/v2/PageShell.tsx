import type { ReactNode } from "react";
import { CellGrid } from "@/components/v2/CellGrid";
import { PageIntroContent } from "@/components/v2/PageIntroGrid";

type PageShellProps = {
  title: string;
  lead?: string;
  size?: "default" | "intro";
  leadSide?: "right" | "left";
  /** The lead's block reveal (PageIntroContent); off on the legal pages. */
  leadReveal?: boolean;
  eyebrow?: string;
  /**
   * The page's content, placed on the 16 / 12 / 4 columns
   * (--s-grid-columns): each block sets its own cells — `col-[2/-2]`
   * between the spines, `READING` for a column of running text.
   */
  children?: ReactNode;
};

/**
 * The page's text column (28 November 2026): cells 1–10 of 16 on a desktop,
 * 1–10 of 12 on a tablet, the full 4 on a phone — the measure the legal
 * pages and the account read at.
 */
export const READING =
  "col-[2/span_4] min-w-0 md:col-[2/span_10] lg:col-[2/span_10]";

/**
 * An inner page on the page's grid (28 November 2026): one section with the
 * frame — the navbar's rule and the two spines — the title and lead on the
 * cells (PageIntroContent), then the content on the same columns. For the
 * pages that are a title and something under it: the legal pages, the
 * account, signing in, the news. The footer follows, outside.
 */
export function PageShell({
  title,
  lead,
  size,
  leadSide,
  eyebrow,
  leadReveal,
  children,
}: PageShellProps) {
  return (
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
          title={title}
          lead={lead}
          size={size}
          leadSide={leadSide}
          eyebrow={eyebrow}
          leadReveal={leadReveal}
        />
        {children && (
          <div
            className="relative grid pb-(--space-section) md:pb-[14svh]"
            style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
          >
            {children}
          </div>
        )}
      </section>
    </div>
  );
}
