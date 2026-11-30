import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { HeroLabCalendar, HeroLabRows } from "@/components/v2/HeroLab";

/**
 * Hero lab (27 November 2026): two directions for the home hero (the third, C, removed on 30 November 2026) on the
 * visible grid, without a photograph. Test bench, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — hero lab",
  robots: { index: false, follow: false },
};

export default function HeroLabPage() {
  return (
    <>
      <div className="v2">
        <HeroLabRows />
        <HeroLabCalendar />
      </div>
      <Footer />
    </>
  );
}
