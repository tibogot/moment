import type { Metadata } from "next";
import Link from "next/link";
import { toLocale } from "@/lib/i18n/config";
import { href } from "@/lib/routes";

/**
 * The test benches' index (30 November 2026): one link per bench, so
 * Thibault can open them without asking where they are. Not linked, not
 * indexed, not in the sitemap; deleted with the benches before launch.
 *
 * The paths are the links' text — no copy to translate. Add a bench here
 * when you create one, remove it when you delete one.
 */
export const metadata: Metadata = {
  title: "Test benches",
  robots: { index: false, follow: false },
};

const BENCHES = [
  "/v1",
  "/v2/hero",
  "/v2/about-v1",
  "/v2/systeme",
  "/v2/evenements",
  "/v2/404",
  "/v2/nav",
  "/v2/footer",
  "/v2/hero-box",
  "/v2/coming-soon",
  "/v2/hero-flip",
  "/v2/hero-sans-voile",
  "/v2/cta",
  "/v2/design-system",
  "/v2/presentation",
  "/v2/hero-words",
  "/v2/hero-words?p=events",
  "/v2/hero-words?style=blocks",
  "/v2/hero-words?p=events&style=blocks",
  "/v2/statement",
  "/v2/statement?v=tissue",
  "/v2/values",
  "/v2/values?c=1",
  "/v2/promo-card",
  "/v2/gallery",
] as const;

export default async function TestBenches({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);

  return (
    <div className="px-(--grid-inset) pt-[20svh] pb-[10svh]">
      <ul className="flex flex-col gap-4">
        {BENCHES.map((path) => (
          <li key={path}>
            <Link
              href={href(locale, path)}
              className="text-headline font-owners-narrow-bold uppercase hover:text-sky"
            >
              {path}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
