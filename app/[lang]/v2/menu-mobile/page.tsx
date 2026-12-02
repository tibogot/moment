import type { Metadata } from "next";
import { Footer } from "@/components/Footer";

/**
 * Test bench (2 December 2026): open the phone menu here (MENU, on a phone
 * or a narrow window) to see the trial — the atelier's address and hours with
 * an order button under the links, then a Moment photo in the space that was
 * empty. Only on this page (MobileNavMenu reads the path); the menu is
 * unchanged everywhere else. The bench's words are its own (test pages are
 * not translated). Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — menu mobile",
  robots: { index: false, follow: false },
};

export default function MobileMenuBench() {
  return (
    <>
      <div
        className="v2 px-(--grid-inset) pb-[40svh]"
        style={{ paddingTop: "calc(var(--grid-band) + 10svh)" }}
      >
        <p className="text-body">
          Ouvrez le menu (MENU, en haut à gauche) sur un téléphone ou dans une
          fenêtre étroite.
        </p>
      </div>
      <Footer />
    </>
  );
}
