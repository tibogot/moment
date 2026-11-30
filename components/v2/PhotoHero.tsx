import type { CSSProperties } from "react";
import type { StaticImageData } from "next/image";
import { HeroParallaxImage } from "@/components/HeroParallaxImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { SlowHeroLayer } from "@/components/v2/SlowHeroLayer";
import { VeilToggle } from "@/components/v2/VeilToggle";
import { cn } from "@/lib/utils";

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
   * A light dark veil over the photo, a band under the navbar and a soft
   * centre, so white type reads on a busy or bright photo. Dark tone only.
   * `?veil=off` in the address hides it, to compare (temporary).
   */
  veil?: boolean;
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
  veil = true,
}: PhotoHeroProps) {
  const light = tone === "light";
  /** White type straight on the photo, no veil: dim it and halo the type. */
  const dim = !light && !veil;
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
      <SlowHeroLayer>
        <HeroParallaxImage
          src={image}
          blurDataURL={blurDataURL}
          drift={0}
          // White type with no veil (30 November 2026): the photo itself a
          // touch darker — a print a little less exposed, not a layer on
          // top — so the type holds on its light parts.
          className={dim ? "brightness-90" : undefined}
        />
        {veil && !light && (
          <div
            aria-hidden
            className="hero-veil pointer-events-none absolute inset-0"
            style={{
              background:
                // A band under the navbar, so white links read on a bright edge,
                // then the centre for the type.
                "linear-gradient(to bottom, rgb(0 0 0 / 0.3), rgb(0 0 0 / 0) 22%), radial-gradient(ellipse 70% 60% at 50% 50%, rgb(0 0 0 / 0.32), rgb(0 0 0 / 0.14) 70%, rgb(0 0 0 / 0.08))",
            }}
          />
        )}
      </SlowHeroLayer>

      <VeilToggle />

      {/* The frame only: cream over a dark photo, sky over a light one. */}
      <CellGrid
        lineClassName={light ? "bg-sky" : "bg-cream"}
        cells={false}
        readout={false}
      />

      <SlowHeroLayer
        className={cn(
          "flex flex-col items-center justify-center px-(--grid-inset) text-center",
          // And a wide, faint halo round the letters only, so they stand
          // off a busy patch of the photo. A filter, not text-shadow: the
          // CSS reveal paints the letters as a clipped background, which a
          // text-shadow would cover.
          dim && "hero-halo",
        )}
      >
        {/* The owners' words (30 November 2026, a trial): the Studio's line
            "Brunch · Lunch · Catering · Coffee Cart" (Delivery dropped the same day: a way of ordering, not an offer), cut on its
            dots and stacked, one word a line, at the hero size (text-hero) — each
            swept in by the CSS block reveal, a beat after the one above.
            A line without dots stays a sentence. */}
        {words.length > 1 ? (
          <p className="flex flex-col items-center">
            {words.map((word, index) => (
              <span key={word} className="text-hero block">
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
        {line && <p className="text-label mt-[3svh]">( {line} )</p>}
      </SlowHeroLayer>
    </section>
  );
}
