import type { ReactNode } from "react";

/**
 * One section pinned under the navbar while the next slides up over it,
 * like a sheet laid on a page (2 December 2026, the designer's trial with
 * the tissue-paper band and "Pour chaque moment"; the same plain-CSS
 * technique as PinnedStatement).
 *
 * The pinned section is `sticky` under the navbar's band; the section
 * passed as `children` shares its parent, sits above it and must be opaque.
 * The pin ends with that parent: once covered, the two scroll on together.
 */
export function PinnedUnder({
  pinned,
  children,
}: {
  pinned: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <div className="sticky top-(--grid-band)">{pinned}</div>
      <div className="relative z-1">{children}</div>
    </div>
  );
}
