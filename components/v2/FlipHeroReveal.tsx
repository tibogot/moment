"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { HeroPhoto } from "@/components/HeroPhoto";
import { VeilToggle } from "@/components/v2/VeilToggle";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Photo = string | StaticImageData;

/** Cells drawn: 16 columns by 5 rows on desktop, 12 by 8 on a tablet, 4 by 6 on a phone. */
const COLS = 16;
const ROWS = 8;

/**
 * Where the small photos sit in the calendar, per breakpoint (grid lines
 * count the margin column as 1, so the first cell is column 2).
 */
const PLACES = [
  "col-[2/span_2] row-[1/span_2] md:col-[3/span_2] md:row-[1/span_2] lg:col-[3/span_2] lg:row-[1/span_2]",
  "hidden md:block md:col-[5/span_3] md:row-[5/span_3] lg:col-[5/span_3] lg:row-[3/span_3]",
  "col-[4/span_2] row-[5/span_2] md:col-[10/span_2] md:row-[1/span_2] lg:col-[12/span_2] lg:row-[1/span_2]",
  "hidden md:block md:col-[10/span_3] md:row-[6/span_2] lg:col-[14/span_3] lg:row-[4/span_2]",
] as const;

/** The photo that becomes the hero: centred, 2 cells by 2 (3 on a tablet). */
const MAIN_PLACE =
  "col-[3/span_2] row-[3/span_2] md:col-[7/span_3] md:row-[2/span_3] lg:col-[9/span_2] lg:row-[2/span_2]";

/** sessionStorage key, and the class the layout's guard puts on <html>. */
const PLAYED_KEY = "moment-hero-played";
const PLAYED_CLASS = "hero-played";

type Rect = { top: number; left: number; width: number; height: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The parallax's travel, as a share of the hero's height: the photo moves
 * down this much while the hero scrolls out (2 December 2026).
 */
const PARALLAX = 0.15;

/**
 * The home hero's reveal (1 December 2026, the designer's question: Flip for
 * something impressive). The brand's grid is a calendar; the story told in
 * three seconds:
 *
 *   1. the calendar draws itself — the cells appear on the cream
 *   2. the moments fill it — five photographs open in cells of different
 *      sizes, one after another
 *   3. one moment takes the whole screen — the centre photo grows from its
 *      cell to the full hero, the others fade, the frame turns white, the
 *      veil comes, the words rise one by one, the bar comes last
 *
 * How the growth is drawn, without a single layout change (1 December 2026:
 * resizing the photo, then its frame, made it shake — each frame the
 * browser rounded the box to the pixel): the main photo is a full-hero layer
 * from the start; a clip-path cuts the visible window — its cell, inset by
 * the padding, then the whole hero — and the photo inside is moved and
 * scaled by transform to cover that window. Window and photo are computed
 * from the same rectangle each frame, so they cannot drift (the technique
 * GreenSock's forum gives for a picture that shakes as it grows).
 *
 * Reduced motion: the end state at once. On the home (`once`) it plays on
 * the first visit of the session; afterwards the hero as it ends.
 */
export function FlipHeroReveal({
  main,
  photos,
  words,
  signature,
  once = false,
  mainBlur,
  parallax = false,
}: {
  main: Photo;
  /** The Studio photo's blurred preview (lqip), shown at once. */
  mainBlur?: string;
  /** Four small ones around it. */
  photos: Photo[];
  words: string[];
  signature: string;
  /**
   * The home: played on the first visit of the session only; afterwards
   * shown as it ends, from the first paint (the layout's guard sets
   * `hero-played` on <html> before paint, globals.css).
   */
  once?: boolean;
  /**
   * The photo drifts slower than the page as the hero scrolls out (2
   * December 2026: tried on /v2/hero-flip, then on the home). The first try jumped: it
   * moved the photo the reveal moves, and started after the reveal, on a
   * page sometimes already scrolled. Here it moves its own frame inside the
   * photo, and follows the scroll from the first frame — before, during and
   * after the reveal — so there is no hand-over, nothing to jump.
   */
  parallax?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const layer = q("[data-main]")[0] as HTMLElement;
      const photo = q("[data-main-photo]")[0] as HTMLElement;
      const slot = q("[data-main-slot]")[0] as HTMLElement;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // open: the photo rising into its cell; grow: cell → whole hero.
      const state = { open: 0, grow: 0 };
      const render = () => {
        const box = section.getBoundingClientRect();
        const cell = slot.getBoundingClientRect();
        const W = box.width;
        const H = box.height;
        const r: Rect = {
          top: lerp(cell.top - box.top, 0, state.grow),
          left: lerp(cell.left - box.left, 0, state.grow),
          width: lerp(cell.width, W, state.grow),
          height: lerp(cell.height, H, state.grow),
        };
        // The window, opened from its foot while it rises.
        const top = r.top + r.height * (1 - state.open);
        layer.style.clipPath = `inset(${top}px ${W - r.left - r.width}px ${H - r.top - r.height}px ${r.left}px)`;
        // The photo covering the window, centred in it.
        const s = Math.max(r.width / W, r.height / H);
        gsap.set(photo, {
          x: r.left + (r.width - W * s) / 2,
          y: r.top + (r.height - H * s) / 2,
          scale: s,
          transformOrigin: "0 0",
          force3D: true,
        });
      };
      const observer = new ResizeObserver(render);
      observer.observe(section);

      let played = false;
      if (once) {
        try {
          played =
            document.documentElement.classList.contains(PLAYED_CLASS) ||
            sessionStorage.getItem(PLAYED_KEY) === "1";
        } catch {
          // No storage (private mode): play it every time.
        }
      }

      const showEnd = () => {
        state.open = 1;
        state.grow = 1;
        render();
        gsap.set(q("[data-cell], [data-small]"), { autoAlpha: 0 });
        gsap.set(q("[data-veil], [data-white-frame]"), { autoAlpha: 1 });
        gsap.set(q("[data-word], [data-sign]"), {
          y: 0,
          yPercent: 0,
          autoAlpha: 1,
        });
      };

      // The parallax (see the prop): its own frame, tied to the scroll from
      // the start. Off with reduced motion.
      let drift: gsap.core.Tween | null = null;
      const frame = q("[data-parallax]")[0] as HTMLElement | undefined;
      if (parallax && frame && !reduce) {
        drift = gsap.fromTo(
          frame,
          { yPercent: 0 },
          {
            // A share of the frame, which is (1 + PARALLAX) hero tall.
            yPercent: (PARALLAX / (1 + PARALLAX)) * 100,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
      const killDrift = () => {
        drift?.scrollTrigger?.kill();
        drift?.kill();
      };

      if (played) {
        // Shown as it ends: the CSS has it from the first paint; this covers
        // a return to the home without a reload.
        document.documentElement.classList.add(PLAYED_CLASS);
        showEnd();
        return () => {
          killDrift();
          observer.disconnect();
        };
      }
      if (reduce) {
        showEnd();
        return () => observer.disconnect();
      }

      // The bar comes last: hidden while the calendar fills.
      const header = document.querySelector("header");
      if (header) gsap.set(header, { autoAlpha: 0, y: -12 });

      gsap.set(q("[data-cell]"), { autoAlpha: 0 });
      render();
      gsap.set(q("[data-small]"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(q("[data-veil], [data-white-frame]"), { autoAlpha: 0 });
      // y: 0 — the CSS start state (globals.css) is read back as pixels.
      gsap.set(q("[data-word]"), { y: 0, yPercent: 110 });
      gsap.set(q("[data-sign]"), { autoAlpha: 0, y: 12 });

      const tl = gsap.timeline({ delay: 0.2 });

      // 1. The calendar draws itself, from the centre out.
      tl.to(q("[data-cell]"), {
        autoAlpha: 1,
        duration: 0.5,
        ease: "power1.out",
        stagger: { each: 0.006, from: "center", grid: "auto" },
      });

      // 2. The moments open, one after another, the main one third.
      const small = q("[data-small]");
      tl.addLabel("open", "-=0.15");
      small.forEach((el, index) => {
        tl.to(
          el,
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.out" },
          `open+=${(index < 2 ? index : index + 1) * 0.12}`,
        );
      });
      tl.to(
        state,
        { open: 1, duration: 0.8, ease: "expo.out", onUpdate: render },
        "open+=0.24",
      );

      // 3. One moment takes the screen.
      tl.addLabel("grow", "+=0.35");
      tl.to(
        state,
        { grow: 1, duration: 1.3, ease: "expo.inOut", onUpdate: render },
        "grow",
      );
      tl.to(
        small,
        { autoAlpha: 0, scale: 0.94, duration: 0.6, ease: "power2.in" },
        "grow",
      );
      tl.to(q("[data-cell]"), { autoAlpha: 0, duration: 0.6 }, "grow+=0.3");
      tl.to(q("[data-veil]"), { autoAlpha: 1, duration: 0.8 }, "grow+=0.8");
      tl.to(
        q("[data-white-frame]"),
        { autoAlpha: 1, duration: 0.6 },
        "grow+=0.8",
      );
      tl.to(
        q("[data-word]"),
        { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 },
        "grow+=1",
      );
      tl.to(
        q("[data-sign]"),
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.4",
      );
      if (header)
        tl.to(
          header,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            // Cleared once in (1 December 2026): a transform left on the
            // header makes it the containing block of its fixed children —
            // the cart and the phone menu were laid out in the bar's height,
            // their cream background covering nothing.
            // The CSS start state hides the header until .hero-played:
            // set it first, or the cleared header would vanish again.
            onComplete: () => {
              document.documentElement.classList.add(PLAYED_CLASS);
              gsap.set(header, {
                clearProps: "transform,opacity,visibility",
              });
            },
          },
          "<",
        );

      // Scrolled during the reveal: the visitor wants the page, so the reveal
      // finishes four times faster rather than holding the scroll (never
      // locked: four seconds stuck on the home would be worse).
      const hurry = () => {
        if (window.scrollY > 8 && tl.isActive()) tl.timeScale(4);
      };
      window.addEventListener("scroll", hurry, { passive: true });

      // At the end, on the home: the reveal is marked as played (not at its start: in development React mounts
      // twice, and a reload halfway replays it).
      tl.eventCallback("onComplete", () => {
        window.removeEventListener("scroll", hurry);
        if (!once) return;
        try {
          sessionStorage.setItem(PLAYED_KEY, "1");
        } catch {
          // No storage: it plays every time.
        }
      });

      return () => {
        killDrift();
        window.removeEventListener("scroll", hurry);
        tl.kill();
        observer.disconnect();
        if (header)
          gsap.set(header, { clearProps: "opacity,visibility,transform" });
      };
    },
    { scope: sectionRef, dependencies: [once, parallax] },
  );

  const cells: { c: number; r: number; className: string }[] = [];
  for (let r = 1; r <= ROWS; r++)
    for (let c = 2; c <= COLS + 1; c++)
      cells.push({
        c,
        r,
        className: cn(
          // The first row has no top rule of its own: the frame draws it on
          // the navbar's (drawn here too, the two stacked into a thick line).
          r > 1 && "border-t",
          c > 5 && "hidden md:block",
          c > 13 && "md:hidden lg:block",
          r > 6 && "max-md:hidden",
          r > 5 && "lg:hidden",
        ),
      });

  return (
    <section
      ref={sectionRef}
      // Under the transparent bar, as the home's hero.
      data-flip-hero
      data-flip-once={once || undefined}
      data-transparent-nav
      className="relative w-full overflow-hidden bg-cream text-cream"
      style={{
        height: "calc(100svh - var(--announcement-h, 0px))",
        paddingBlock: "var(--grid-band)",
      }}
    >
      <VeilToggle />

      {/* The frame, sky on the cream; white once the photo is full. */}
      <CellGrid lineClassName="bg-sky" cells={false} readout={false} />

      {/* The calendar: its cells and the photographs in them. */}
      <div
        className="grid h-full [--hr:6] md:[--hr:8] lg:[--hr:5]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--hr), 1fr)",
        }}
      >
        {cells.map(({ c, r, className }) => (
          <span
            key={`${c}-${r}`}
            data-cell
            aria-hidden
            className={cn("border-l border-sky", className)}
            style={{ gridColumn: c, gridRow: r }}
          />
        ))}

        {photos.slice(0, PLACES.length).map((photo, index) => (
          <div
            key={index}
            data-small
            aria-hidden
            className={cn(
              "relative overflow-hidden p-(--v2-pad)",
              PLACES[index],
            )}
          >
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src={photo}
                alt=""
                fill
                sizes="20vw"
                // On screen from the first frame of the reveal: loaded at
                // once, not lazily (the hero photo still goes first, with
                // its high priority).
                loading="eager"
                className="object-cover"
              />
            </div>
          </div>
        ))}

        {/* The main photo's cell, measured, never drawn: inset by the cell
            padding as the small ones, so no photo covers a rule. */}
        <div aria-hidden className={cn("p-(--v2-pad)", MAIN_PLACE)}>
          <div data-main-slot className="h-full w-full" />
        </div>
      </div>

      {/* The main photo: a full-hero layer, its window cut by clip-path. */}
      <div
        data-main
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        <div data-main-photo className="absolute inset-0 will-change-transform">
          {parallax ? (
            // Taller than the hero by the travel, upwards: as it moves
            // down, the photo still covers the top.
            <div
              data-parallax
              className="absolute inset-x-0 bottom-0 will-change-transform"
              style={{ height: `${(1 + PARALLAX) * 100}%` }}
            >
              <HeroPhoto src={main} blurDataURL={mainBlur} />
            </div>
          ) : (
            // Capped, cropped to the screen, first in line (HeroPhoto).
            <HeroPhoto src={main} blurDataURL={mainBlur} />
          )}
        </div>
      </div>

      {/* The veil, as the home's: a band under the navbar and a soft centre. */}
      <div
        data-veil
        aria-hidden
        // .hero-veil: hidden with ?veil=off, to compare (VeilToggle).
        className="hero-veil pointer-events-none absolute inset-0 z-11"
        style={{
          background:
            "linear-gradient(to bottom, rgb(0 0 0 / 0.3), rgb(0 0 0 / 0) 22%), radial-gradient(ellipse 70% 60% at 50% 50%, rgb(0 0 0 / 0.32), rgb(0 0 0 / 0.14) 70%, rgb(0 0 0 / 0.08))",
        }}
      />

      <div
        data-white-frame
        className="pointer-events-none absolute inset-0 z-12"
      >
        <CellGrid lineClassName="bg-cream" cells={false} readout={false} />
      </div>

      {/* The words, one a line, each rising out of its own line. */}
      <div
        data-words
        className="pointer-events-none absolute inset-0 z-13 flex flex-col items-center justify-center text-center"
      >
        <p className="flex flex-col items-center">
          {words.map((word) => (
            <span key={word} className="block overflow-hidden">
              <span data-word className="text-hero block">
                {word}
              </span>
            </span>
          ))}
        </p>
        {signature && (
          <p data-sign className="text-label mt-[3svh]">
            ( {signature} )
          </p>
        )}
      </div>
    </section>
  );
}
