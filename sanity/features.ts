/**
 * What the Studio shows of work not ready for the owners yet.
 *
 * SHOW_ABOUT_PHOTOS (29 November 2026): the "Page À propos" document (its
 * five page photos and the two of the À propos menu), the "Nos produits" menu
 * photo on the home document and the FAQ's ordering photo. Hidden while
 * Thibault finishes the À propos design, so a `npx sanity deploy` (for the
 * guide, say) does not hand them slots that may still change. The site reads
 * these slots either way — empty, they keep the built-in photos.
 *
 * `true` since 2 December 2026 (the page settled; the slots match it).
 */
export const SHOW_ABOUT_PHOTOS = true;
