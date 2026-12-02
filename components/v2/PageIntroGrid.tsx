import type { CSSProperties } from "react";
import { CellGrid } from "@/components/v2/CellGrid";
import { cn } from "@/lib/utils";

type PageIntroGridProps = {
  title: string;
  lead?: string;
  /**
   * "intro" (the default since 30 November 2026, every page alike): the
   * home's intro headline ("Moment livre vos petits-déjeuners…",
   * IntroCells), same size and leading. "default": the larger display size
   * every page had until then — kept for a page that needs it.
   */
  size?: "default" | "intro";
  /**
   * Where the lead sits under the title: from the left under the title's
   * first letter — the default since 30 November 2026, every page alike, as
   * the shop and Collaborations — or pushed right ("right"), as every page
   * had it until then.
   */
  leadSide?: "right" | "left";
  /** A button under the lead (Collaborations: "Devenir partenaire"). */
  action?: { href: string; label: string };
  /**
   * The lead's block reveal; off on the legal pages (2 December 2026, the
   * designer: on their short line it read as a glitch). The title keeps it.
   */
  leadReveal?: boolean;
  /** A small line above the title (an article's category · date · author). */
  eyebrow?: string;
  /**
   * The space above the title, under the navbar's rule: "tight", 4svh — the
   * default since 30 November 2026, every page alike — or "default", the
   * 8svh every page had until then. Not a grid measure either way: the cells
   * are not drawn there.
   */
  top?: "default" | "tight";
  /**
   * Half the space between the title and the lead, and under the lead
   * (1 December 2026, the shop: the order rules follow it as one block).
   */
  compact?: boolean;
};

/**
 * An inner page's header on the v2 grid: the v2 counterpart of
 * `components/PageIntro.tsx`, same title and lead, same type sizes.
 *
 * Built like the home's intro section (`IntroGridSection`): frame and bands,
 * cells not drawn, the two blocks in a subgrid on the page's columns — the
 * title from the page inset, the lead under it, pushed right, at a fixed gap.
 *
 * On the page grid (16 / 12 / 4 cells, --s-grid-columns), like the home and
 * the FAQ, with the text a cell's padding (--v2-pad) in from the lines.
 *
 * Columns, as cells:  mobile 4 — title 1–4, lead 2–4
 *                     tablet 12 — title 1–12, lead 5–12
 *                     desktop 16 — title 1–14, lead 9–16
 */
export function PageIntroGrid({ title, lead, size }: PageIntroGridProps) {
  return (
    <section className="relative w-full bg-cream">
      <CellGrid lineClassName="bg-sky" readout={false} cells={false} />
      <div style={{ paddingBlock: "var(--grid-band)" }}>
        <PageIntroContent title={title} lead={lead} size={size} />
      </div>
    </section>
  );
}

/**
 * The title and lead alone, without a section round them — for a page whose
 * first section continues straight into something else, like the photographs
 * on /events (`PhotoGridSection`'s `header`): one section, one band.
 */
export function PageIntroContent({
  title,
  lead,
  size = "intro",
  leadSide = "left",
  action,
  leadReveal = true,
  eyebrow,
  top = "tight",
  compact = false,
}: PageIntroGridProps) {
  return (
    <div
      className="relative grid"
      style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
    >
      <div
        className={cn(
          "col-[2/span_4] grid grid-cols-subgrid md:col-[2/span_12] lg:col-[2/span_16]",
          compact ? "gap-y-[2.5svh] pb-[3svh]" : "gap-y-[5svh] pb-[7svh]",
          top === "tight" ? "pt-[4svh]" : "pt-[8svh]",
        )}
      >
        <div className="col-[1/span_4] min-w-0 px-(--v2-pad) text-left md:col-[1/span_12] lg:col-[1/span_14]">
          {eyebrow && (
            <p className="text-label mb-6 text-black/50">{eyebrow}</p>
          )}
          {/* The page's title reveals in CSS (`css-reveal`, globals.css),
              from the first paint (30 November 2026): with TextReveal it
              stayed hidden until the JavaScript had run — up to 3.7 s on a
              slow phone, and the page's largest paint. */}
          <h1
            className={`font-owners-narrow-bold max-w-full tracking-[-0.005em] wrap-break-word text-black uppercase ${
              size === "intro" ? "text-headline" : "text-display"
            }`}
          >
            <span className="css-reveal">{title}</span>
          </h1>
        </div>

        {lead && (
          <div
            className={
              leadSide === "left"
                ? "col-[1/span_4] min-w-0 px-(--v2-pad) text-left md:col-[1/span_8] lg:col-[1/span_8]"
                : "col-[2/span_3] min-w-0 px-(--v2-pad) text-left md:col-[5/span_8] lg:col-[9/span_8]"
            }
          >
            {/* In CSS too, a beat after the title, so the two play as one
                sequence from the first paint. */}
            <p className="text-body max-w-full wrap-break-word text-black">
              {leadReveal ? (
                <span
                  className="css-reveal"
                  style={{ "--css-reveal-delay": "0.35s" } as CSSProperties}
                >
                  {lead}
                </span>
              ) : (
                lead
              )}
            </p>
            {action && (
              <a
                href={action.href}
                className="mt-[4svh] inline-block border border-sky bg-sky px-3 py-2.5 cta-slide"
              >
                <span className="text-label">{action.label}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
