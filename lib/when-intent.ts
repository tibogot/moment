/**
 * Run deferred, non-visible work (the navbar's hidden panels, the menus'
 * product catalogue) at the visitor's first gesture (29 November 2026,
 * performance).
 *
 * It used to be `requestIdleCallback` with a 3s timeout. On a slow phone the
 * page is never idle within 3s, so the timeout fired anyway, mid-load, and
 * mounted the cart, the menu and the catalogue in one long task (Lighthouse
 * mobile: seconds of blocking time). Even without the timeout, a slow network
 * leaves short idle gaps while chunks download, and the work landed in them.
 *
 * Nothing here is seen before the visitor reaches for it, and reaching for it
 * is a gesture: any click is preceded by a pointer move, a touch or a key, so
 * the panels are ready before they are asked for. Opening one still mounts it
 * at once (the callers check that separately). Not "scroll": the site scrolls
 * itself to the top on load (ScrollToTop).
 */
const GESTURES = [
  "pointermove",
  "pointerdown",
  "touchstart",
  "keydown",
  "wheel",
] as const;

export function whenIntent(run: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  let done = false;

  const cleanup = () => {
    for (const name of GESTURES) window.removeEventListener(name, fire);
  };
  function fire() {
    if (done) return;
    done = true;
    cleanup();
    run();
  }

  for (const name of GESTURES) {
    window.addEventListener(name, fire, { passive: true, once: true });
  }

  return () => {
    done = true;
    cleanup();
  };
}
