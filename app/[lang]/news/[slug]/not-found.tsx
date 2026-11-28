"use client";

import { LocaleLink as Link } from "@/components/LocaleLink";
import { Footer } from "@/components/Footer";
import { PageShell } from "@/components/v2/PageShell";
import { useDictionary } from "@/components/LocaleProvider";
import { routes } from "@/lib/routes";

/**
 * A Client Component so it can read the dictionary from context.
 *
 * `not-found.tsx` takes no params, so there is no `lang` to load a dictionary
 * with on the server — but it renders inside the locale layout, and a server
 * component passed through a client Provider still reads its context.
 *
 * Articles are served per language, so asking for one in a language it was
 * not written in lands here rather than
 * showing the wrong language's article — which the copy says out loud.
 */
export default function NewsArticleNotFound() {
  const t = useDictionary().news.notFound;

  return (
    <>
      {/* On the page's grid (28 November 2026). */}
      <PageShell title={t.title} lead={t.body}>
        <div className="col-[3/span_3] px-(--v2-pad) md:col-[6/span_8] lg:col-[10/span_8]">
          <Link
            href={routes.news}
            className="font-owners-medium inline-block border border-sky bg-sky px-3 py-2.5 text-[11px] uppercase tracking-wide transition-colors duration-500 hover:bg-cream"
          >
            {t.back}
          </Link>
        </div>
      </PageShell>
      <Footer />
    </>
  );
}
