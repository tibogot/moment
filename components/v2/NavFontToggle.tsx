"use client";

import { useEffect } from "react";

/**
 * Temporary (1 December 2026): `?navfont=bold` in the address sets the
 * navbar's words in Owners Narrow Bold, the titles' face, instead of Owners
 * Medium — to judge it on the real bar. The rule is in globals.css
 * (html[data-nav-font="bold"]). Remove once decided.
 */
export function NavFontToggle() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("navfont") === "bold") {
      document.documentElement.dataset.navFont = "bold";
    }
  }, []);
  return null;
}
