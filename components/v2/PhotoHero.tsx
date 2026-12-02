import type { CSSProperties } from "react";
import type { StaticImageData } from "next/image";
import { HeroParallaxImage } from "@/components/HeroParallaxImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { SlowHeroLayer } from "@/components/v2/SlowHeroLayer";
import { VeilToggle } from "@/components/v2/VeilToggle";
import { RiseWords } from "@/components/v2/RiseWords";
import TextReveal from "@/components/TextReveal";
import { REVEAL_BLOCK } from "@/lib/colors";

/** The hero frame's lines: "sky" always, or "photo" (cream or sky by tone). */
const HERO_FRAME: "sky" | "photo" = "sky";

type PhotoHeroProps = {
  /** The brand's signature, shown small in brackets: "Life is moments". */
  signature: string;
  /** Empty: no sentence under the signature (the owners removed it). */
  lead: string;
  /**
   * The photograph: a URL from the Studio (with its blur placeholder), or a
   * bundled one until one is uploaded.
   */
  image: string | StaticImageData;
  blurDataURL?: string;
  /**
   * "light" for a light photograph: black type and sky lines, and the navbar
   * turns black over it too (`data-hero-tone`, read by Navbar and
   * globals.css). Set in the Studio, "Page d'accueil".
   */
  tone?: "dark" | "light";
  /**
   * Each word on its own cream block, black type, fitted to the word and
   * stacked like a strip of labels; the signature on a small one under them
   * (30 November 2026, a trial on /v2/hero-box — a first try had one block
   * round all the words). The blocks carry the contrast, so the photo keeps
   * its own light: no veil.
   */
  boxed?: boolean;
  /**
   * A title at the bottom left and a sentence at the bottom right, on the
   * grid, a cell's padding above the frame's bottom band (1 December 2026,
   * the coffee page's hero).
   */
  caption?: { title: string; text: string };
  /**
   * The frame's lines on this hero, over HERO_FRAME: "cream" with the
   * transparent bar over it (1 December 2026, the coffee page's trial —
   * white lines with the white words).
   */
  frame?: "sky" | "cream";
  /** The dark veil under white type; off to compare (/v2/hero-sans-voile). */
  veil?: boolean;
  /**
   * How the caption arrives (2 December 2026, trials on /v2/hero-words):
   * "words" — the title rises word by word, then its sentence fades in, the
   * end of the home's reveal without its intro; "blocks" — the site's own
   * reveal, a sky block sweeping each line, as every title under it.
   * Unset: no animation.
   */
  reveal?: "words" | "blocks";
};

/**
 * The home hero while its new design is drawn (27 November 2026): the
 * photograph full screen, the veil, the frame, and only "( Life is moments )".
 *
 * The owners asked for BRUNCH · LUNCH · CATERING · COFFEE CART · DELIVERY in
 * place of the slogan. Tried as a row and one word at a time with the block
 * reveal (commits 7f1005b, 33a3d27): it read as a list, not as a hero, so it
 * is out until the new design — their wish to say what Moment does up front
 * is noted for it.
 *
 * White type by default (the dark tone): on their bright photo it reads
 * better than black. One screen: the viewport minus the announcement bar when
 * it is on. The navbar is transparent over it (`data-transparent-nav`).
 */
export function PhotoHero({
  signature,
  lead,
  image,
  blurDataURL,
  tone = "dark",
  boxed = false,
  caption,
  frame,
  veil = true,
  reveal,
}: PhotoHeroProps) {
  const light = tone === "light" || boxed;
  const line = signature.replace(/\s+/g, " ").trim();
  const words = lead
    .split(/\s*[·•|]\s*/)
    .map((word) => word.trim())
    .filter(Boolean);
  return (
    <section
      className={`relative w-full overflow-hidden ${light ? "text-black" : "text-cream"}`}
      style={
        {
          height: "calc(100svh - var(--announcement-h, 0px))",
        } as CSSProperties
      }
      data-transparent-nav
      data-hero-tone={tone}
    >
      {/* The slow hero (30 November 2026, a trial): the photo with its
          veil, and the slogan, rise slower than the page (SlowHeroLayer);
          the frame stays with the page. The photo's own drift is off. */}
      {/* The photo drifts as the home's (2 December 2026, the designer: one
          parallax across the site): 15% of the hero, the words with the
          page. It was 40%, the words lagging too. */}
      <SlowHeroLayer lag={caption ? 15 : undefined}>
        <HeroParallaxImage src={image} blurDataURL={blurDataURL} drift={0} />
        {/* Under white type, always (30 November 2026: no longer a Studio
            setting): a light dark veil, a band under the navbar and a soft
            centre, so the type reads on a busy or bright photo.
            `?veil=off` in the address hides it, to compare (temporary). */}
        {!light && veil && (
          <div
            aria-hidden
            className="hero-veil pointer-events-none absolute inset-0"
            style={{
              background: caption
                ? // The caption sits at the foot (1 December 2026): the
                  // shade rises from the bottom instead of the centre.
                  "linear-gradient(to bottom, rgb(0 0 0 / 0.25), rgb(0 0 0 / 0) 22%), linear-gradient(to top, rgb(0 0 0 / 0.55), rgb(0 0 0 / 0.3) 45%, rgb(0 0 0 / 0.12) 65%, rgb(0 0 0 / 0) 85%)"
                : // A band under the navbar, so white links read on a bright
                  // edge, then the centre for the type.
                  "linear-gradient(to bottom, rgb(0 0 0 / 0.3), rgb(0 0 0 / 0) 22%), radial-gradient(ellipse 70% 60% at 50% 50%, rgb(0 0 0 / 0.32), rgb(0 0 0 / 0.14) 70%, rgb(0 0 0 / 0.08))",
            }}
          />
        )}
      </SlowHeroLayer>

      <VeilToggle />

      {/* The frame only. Sky since 30 November 2026: with the cream bar
          kept over the hero (Navbar's NAV_OVER_HERO "solid"), the site's
          sky lines run on down the photo. Set HERO_FRAME to "photo" for
          the earlier choice — cream over a dark photo, sky over a light
          one — which goes with the transparent bar. */}
      <CellGrid
        lineClassName={
          frame
            ? frame === "cream"
              ? "bg-cream"
              : "bg-sky"
            : HERO_FRAME === "sky" || light
              ? "bg-sky"
              : "bg-cream"
        }
        cells={false}
        readout={false}
      />

      {/* The caption scrolls with the page, as the home's words (2
          December 2026: it lagged with the photo, 40%, while the home's
          words do not). Its bottom line a cell's padding above the bottom
          band. Title on cells 1–8
          (1–7 on a tablet), the text on 12–16 (8–12); stacked on a
          phone. */}
      {caption && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-x-0 grid items-end gap-y-[2svh]"
            style={{
              bottom: "var(--grid-band)",
              gridTemplateColumns: "var(--s-grid-columns)",
            }}
          >
            {/* The page's h1: the coffee page has no other title since its
              intro section was removed (1 December 2026). */}
            {reveal === "blocks" ? (
              // The site's block reveal (TextReveal): the grid placement on
              // a wrapper, text-left so the split lines are not centred.
              <>
                <div className="col-[2/span_4] min-w-0 p-(--v2-pad) pb-0 text-left md:col-[2/span_7] md:pb-(--v2-pad) lg:col-[2/span_8]">
                  <TextReveal
                    animateOnScroll={false}
                    blockColor={REVEAL_BLOCK}
                    delay={0.2}
                    stagger={0.12}
                  >
                    <h1 className="text-hero leading-[1.12] md:text-[min(5.4vw,8.6svh)]">
                      {caption.title}
                    </h1>
                  </TextReveal>
                </div>
                <div className="col-[2/span_4] min-w-0 p-(--v2-pad) text-left md:col-[9/span_5] lg:col-[13/span_5]">
                  <TextReveal
                    animateOnScroll={false}
                    blockColor={REVEAL_BLOCK}
                    delay={0.55}
                    stagger={0.08}
                    duration={0.6}
                  >
                    <p className="text-body text-pretty">{caption.text}</p>
                  </TextReveal>
                </div>
              </>
            ) : (
              <>
                <h1
                  // The hero's face a step under its size (1 December 2026:
                  // the headline read small, the hero size large; ~78px at
                  // 1440), more air between the lines than its own 1.04, and
                  // narrower: cells 1–8 (1–7 on a tablet).
                  className="text-hero col-[2/span_4] min-w-0 p-(--v2-pad) pb-0 leading-[1.12] md:col-[2/span_7] md:pb-(--v2-pad) md:text-[min(5.4vw,8.6svh)] lg:col-[2/span_8]"
                >
                  {reveal === "words" ? (
                    <RiseWords text={caption.title} />
                  ) : (
                    caption.title
                  )}
                </h1>
                <p
                  data-rise-after={reveal === "words" || undefined}
                  className="text-body col-[2/span_4] min-w-0 p-(--v2-pad) text-pretty md:col-[9/span_5] lg:col-[13/span_5]"
                >
                  {caption.text}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* No shadow or halo on the type (30 November 2026: it looks cheap);
          the veil is what makes it read — or, boxed, the cream blocks. */}
      <SlowHeroLayer className="flex flex-col items-center justify-center px-(--grid-inset) text-center">
        <div className="contents">
          {/* The owners' words (30 November 2026, a trial): the Studio's line
            "Brunch · Lunch · Catering · Coffee Cart" (Delivery dropped the same day: a way of ordering, not an offer), cut on its
            dots and stacked, one word a line, at the hero size (text-hero) — each
            swept in by the CSS block reveal, a beat after the one above.
            A line without dots stays a sentence. */}
          {words.length > 1 ? (
            <p
              className={`flex flex-col items-center ${boxed ? "gap-[0.8svh]" : ""}`}
            >
              {words.map((word, index) => (
                <span
                  key={word}
                  // Boxed: the block a little wider than the word, and a
                  // touch more room above, where the capitals sit (no
                  // descenders), so the word reads centred in it.
                  className={`text-hero block ${boxed ? "bg-cream px-[0.2em] pt-[0.06em]" : ""}`}
                >
                  <span
                    className="css-reveal"
                    style={
                      {
                        "--css-reveal-delay": `${0.35 + index * 0.12}s`,
                      } as CSSProperties
                    }
                  >
                    {word}
                  </span>
                </span>
              ))}
            </p>
          ) : (
            lead && (
              <p className="text-body max-w-[40ch] text-balance">{lead}</p>
            )
          )}

          {/* The signature under the words (30 November 2026, the user's
            call): the words say what Moment does, the brackets sign it. */}
          {line && (
            <p
              className={`text-label mt-[3svh] ${boxed ? "bg-cream px-(--v2-pad) py-2.5" : ""}`}
            >
              ( {line} )
            </p>
          )}
        </div>
      </SlowHeroLayer>
    </section>
  );
}
