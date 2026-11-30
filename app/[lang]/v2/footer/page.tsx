import type { Metadata } from "next";
import Link from "next/link";
import { FooterOpen, type FooterTone } from "@/components/v2/FooterOpen";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Test bench: a new footer without the drawn grid (30 November 2026), in
 * three tones — `?tone=black` (the default), `sky`, `cream` — picked from
 * the switcher at the foot of the screen. The site's footer (FooterCells)
 * is unchanged. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — footer",
  robots: { index: false, follow: false },
};

const TONES: FooterTone[] = ["black", "sky", "cream"];

export default async function FooterBench({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ tone?: string }>;
}) {
  const locale = toLocale((await params).lang);
  const { tone: asked } = await searchParams;
  const tone = TONES.find((t) => t === asked) ?? "black";
  const dict = await getDictionary(locale);

  return (
    <>
      {/* A screen of page above, so the footer is seen where it lands. */}
      <div className="h-[60svh] bg-cream" />
      <div className="v2">
        <FooterOpen headline={dict.about.cta.headline} tone={tone} />
      </div>

      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 border border-sky bg-cream">
        {TONES.map((name, index) => (
          <Link
            key={name}
            href={`${href(locale, "/v2/footer")}?tone=${name}`}
            aria-current={name === tone ? "page" : undefined}
            className={cn(
              "text-button flex h-10 w-10 items-center justify-center border-sky not-last:border-r",
              name === tone ? "bg-sky" : "hover:bg-sky/30",
            )}
          >
            {index + 1}
          </Link>
        ))}
      </nav>
    </>
  );
}
