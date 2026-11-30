"use client";

import Image from "next/image";
import { useEffect } from "react";
import { CellGrid } from "@/components/v2/CellGrid";

/**
 * Design preview of the holding page ("Bientôt en ligne"), on the site's
 * 16 / 12 / 4 grid since 30 November 2026 (it was on the old 12 / 9 / 4 hero
 * grid, the text set from the old gutters).
 *
 * The real page is a separate static site — `moment-coming-soon/index.html`
 * next to this project, with its own `/api/notify` on Vercel — and its copy
 * lives there. This is only a mock-up of what it would look like on the
 * site's grid, so the copy is written here rather than going through this
 * site's dictionaries. The form does nothing here.
 *
 * English throughout (21 November 2026): one page for every visitor, and the
 * client wrote the headline and the sign-up in English — the neutral language
 * between French and Dutch in Brussels. Only the eyebrow stays in all three
 * languages, as a nod to them.
 *
 * Full screen, the cells drawn. As on the site: every text one cell padding
 * in from a line (--v2-pad), the masthead in the top band with the logo on
 * the centre line, the words in a cleared block of whole cells at the foot
 * of the field (cells 1–10 on a desktop, 1–9 on a tablet, the 4 on a
 * phone), the contact line in the bottom band. The site's named type
 * styles, no sizes typed by hand.
 */
export function ComingSoonGrid() {
  // The preview is a layer over the site, which keeps a scrollbar gutter
  // (globals.css, scrollbar-gutter: stable) that a fixed layer cannot cover —
  // the site's scrollbar showed down the right. While this page is up, the
  // page underneath neither scrolls nor reserves the gutter; both come back
  // on leaving. The real holding page is a page of its own and needs none of
  // this.
  useEffect(() => {
    const root = document.documentElement;
    const previous = {
      overflow: root.style.overflow,
      gutter: root.style.scrollbarGutter,
    };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "auto";
    return () => {
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
    };
  }, []);

  return (
    // Over the site's navbar (z-40): the holding page has none.
    <div
      lang="en"
      className="v2 fixed inset-0 z-50 overflow-y-auto bg-cream text-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <section className="relative flex min-h-svh flex-col">
        <CellGrid lineClassName="bg-sky" readout={false} subdivide={2} />

        {/* Masthead, in the top band: the two words a padding in from the
            margin lines, the logo on the centre line. */}
        <header
          className="text-label relative grid h-(--grid-band) shrink-0 items-center"
          style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
        >
          <span className="col-[2/span_2] row-1 px-(--v2-pad) md:col-[2/span_4]">
            Catering
          </span>
          <Image
            src="/brand/Moment-Logotype.svg"
            alt="Moment"
            width={1437}
            height={220}
            priority
            className="col-[2/-2] row-1 h-auto w-(--nav-logo) justify-self-center brightness-0"
          />
          <span className="col-[4/span_2] row-1 px-(--v2-pad) text-right md:col-[10/span_4] lg:col-[14/span_4]">
            Brussels
          </span>
        </header>

        {/* The field: the words at its foot, in a cleared block of cells. */}
        <div
          className="relative grid flex-1 content-end"
          style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
        >
          <div
            data-grid-hole
            className="col-[2/span_4] p-(--v2-pad) pb-[4svh] md:col-[2/span_9] lg:col-[2/span_10]"
          >
            {/* The one trilingual line. */}
            <p className="text-label">
              <span lang="fr">Bientôt en ligne</span> ·{" "}
              <span lang="nl">Binnenkort online</span> · Coming soon
            </p>
            <h1 className="text-display mt-[2.5svh] md:whitespace-nowrap">
              Good things
              <br />
              take a moment.
            </h1>
            <p className="text-body mt-[3svh] max-w-[40ch]">
              Our new website is coming very soon. In the meantime, find us on
              Instagram or write to us.
            </p>

            {/* The sign-up, drawn like the site's inputs and its sky button.
                Inert in this preview. */}
            <form
              className="mt-[3.5svh] max-w-120"
              onSubmit={(event) => event.preventDefault()}
            >
              <label htmlFor="cs-email" className="text-body block">
                Leave your email and be the first to know.
              </label>
              <div className="mt-3 flex border border-sky bg-cream focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-black">
                <input
                  id="cs-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="text-body min-w-0 flex-1 bg-transparent px-3.5 py-3 outline-none placeholder:text-black/50"
                />
                <button
                  type="submit"
                  className="text-button border-l border-sky bg-sky px-4.5 transition-colors duration-500 hover:bg-cream"
                >
                  Notify me
                </button>
              </div>
              <p className="text-body-small mt-2.5 opacity-60">
                We&apos;ll only use it to tell you when the new site opens.
              </p>
            </form>
          </div>
        </div>

        {/* Contact line, in the bottom band, a padding in from the margin
            lines (it wraps on a phone). */}
        <footer
          className="text-body-small relative flex min-h-(--grid-band) shrink-0 flex-wrap items-center gap-x-6 gap-y-2.5 py-3"
          style={{
            paddingInline: "calc(var(--grid-margin) + var(--v2-pad))",
          }}
        >
          <span className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/moment.brussels/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:opacity-60"
            >
              <Image src="/brand/instagram.svg" alt="" width={18} height={18} />
            </a>
            <a
              href="https://www.facebook.com/moment.brussels/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="hover:opacity-60"
            >
              <Image src="/brand/facebook.svg" alt="" width={18} height={18} />
            </a>
          </span>
          <a href="tel:+32472355153" className="hover:opacity-60">
            +32 472 35 51 53
          </a>
          <a href="mailto:info@moment-lab.be" className="hover:opacity-60">
            info@moment-lab.be
          </a>
          {/* The address from a tablet up: on a phone the line would wrap
              under the band. */}
          <span className="hidden md:ml-auto md:inline">
            Rue des Glands 21A, 1190 Forest
          </span>
        </footer>
      </section>
    </div>
  );
}
