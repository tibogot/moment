import { cn } from "@/lib/utils";

/**
 * The small 3/4 rectangle before a section label — the grid's cell as a
 * bullet (25 November 2026). One component since 29 November 2026, so every
 * label carries the same mark.
 *
 * Sized and set on the capitals, not centred on the line: exactly Owners
 * Medium's cap height (0.70em, measured) by three quarters of it, and an
 * empty inline-block's baseline is its bottom edge, so in a row aligned on
 * baselines it stands on the text's baseline and its top meets the tops of
 * the capitals. (Centred on the line box it sat low: capitals have no
 * descenders, so they sit above the middle of their line.)
 *
 * Put it in an `inline-flex items-baseline gap-2` row with the label.
 */
export function LabelMark({ onSky = false }: { onSky?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block h-[0.7em] w-[0.525em] shrink-0",
        onSky ? "bg-cream" : "bg-sky",
      )}
    />
  );
}
