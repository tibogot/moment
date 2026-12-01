/**
 * The diagonal for a day that cannot be booked, bottom-left to top-right like
 * the brand card's, in --palette-line — the colour the rules take, palette
 * preview included.
 *
 * An SVG line, not a gradient: a gradient's hard stops are not anti-aliased,
 * so a slanted one renders as a staircase on a standard-density screen. The
 * SVG stretches with its cell (preserveAspectRatio none) while the stroke
 * stays the rules' 2px (non-scaling-stroke). Its parent must be positioned.
 */
export function Diagonal() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <line
        x1="0"
        y1="100"
        x2="100"
        y2="0"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        style={{ stroke: "var(--palette-line)" }}
      />
    </svg>
  );
}
