import type { Metadata } from "next";
import { Deck } from "./Deck";

/**
 * Moment, presented by Rond Carré (2 December 2026, Ononto's conference):
 * a deck in the agency's own guidelines. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "Moment — Rond Carré Studio",
  robots: { index: false, follow: false },
};

export default function PresentationPage() {
  return <Deck />;
}
