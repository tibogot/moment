import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { StatementCells } from "@/components/v2/StatementCells";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { href } from "@/lib/routes";

/**
 * Test bench (2 December 2026): Moment's sentence on their parentheses, two
 * ways — between tall parentheses (default) or on the tissue paper
 * (`?v=tissue`) — before one replaces the large statement on À propos. Not
 * linked, not indexed; the bench's links are its own (test pages are not
 * translated).
 */
export const metadata: Metadata = {
  title: "v2 — statement",
  robots: { index: false, follow: false },
};

export default async function StatementBench({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ v?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const tissue = (await searchParams).v === "tissue";
  const dict = await getDictionary(locale);

  return (
    <>
      <div className="v2" style={{ paddingTop: "var(--grid-band)" }}>
        <StatementCells
          text={dict.about.statement.headline}
          variant={tissue ? "tissue" : "parens"}
        />
        <p className="text-label px-(--grid-inset) py-[8svh]">
          <Link
            href={href(locale, tissue ? "/v2/statement" : "/v2/statement?v=tissue")}
            className="underline"
          >
            {tissue ? "→ Entre parenthèses" : "→ Papier de soie"}
          </Link>
        </p>
      </div>
      <Footer />
    </>
  );
}
