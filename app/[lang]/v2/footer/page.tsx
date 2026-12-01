import type { Metadata } from "next";
import Link from "next/link";
import { FooterCells } from "@/components/v2/FooterCells";
import { FooterOpen } from "@/components/v2/FooterOpen";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Test bench: a new footer without the drawn cells (30 November 2026), in
 * two tones, beside the site's footer to compare — `?v=sky` (the default),
 * `cream`, and `current` (FooterCells, as on every page), picked from the
 * switcher at the foot of the screen. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — footer",
  robots: { index: false, follow: false },
};

const VERSIONS = ["sky", "cream", "current"] as const;
type Version = (typeof VERSIONS)[number];

export default async function FooterBench({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ v?: string; tone?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const { v, tone } = await searchParams;
  // `tone` was the parameter's first name: old links still land.
  const asked = v ?? tone;
  const version: Version = VERSIONS.find((name) => name === asked) ?? "sky";
  const dict = await getDictionary(locale);

  return (
    <>
      {/* A screen of page above, so the footer is seen where it lands. */}
      <div className="h-[60svh] bg-cream" />
      {version === "current" ? (
        <div className="v2">
          <FooterCells />
        </div>
      ) : (
        <div className="v2">
          <FooterOpen
            headline={dict.about.cta.headline}
            newsletter={dict.home.newsletter}
            tone={version}
          />
        </div>
      )}

      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 border border-sky bg-cream">
        {VERSIONS.map((name, index) => (
          <Link
            key={name}
            href={`${href(locale, "/v2/footer")}?v=${name}`}
            aria-current={name === version ? "page" : undefined}
            className={cn(
              "text-button flex h-10 w-10 items-center justify-center border-sky not-last:border-r",
              name === version ? "bg-sky" : "hover:bg-sky/30",
            )}
          >
            {index + 1}
          </Link>
        ))}
      </nav>
    </>
  );
}
