/**
 * The « ↗ » after a link that leaves the site, drawn rather than typed (2
 * December 2026): the character has an emoji form, and iOS showed it as a
 * blue emoji box beside Instagram and Facebook. Sized and coloured by the
 * text it follows.
 */
export function ExternalArrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 10 10"
      className="ml-[0.3em] inline-block h-[0.62em] w-[0.62em] align-baseline"
    >
      <path
        d="M2 8 L8 2 M3.4 2 H8 V6.6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinecap="square"
      />
    </svg>
  );
}
