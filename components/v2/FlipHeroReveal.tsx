"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import type { StaticImageData } from "next/image";
import { CdnImage as Image } from "@/components/CdnImage";
import { CellGrid } from "@/components/v2/CellGrid";
import { gsap } from "@/lib/gsap";
import { loadFlip } from "@/lib/gsap/flip";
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

/**
 * A reveal for the home hero, on a test page (1 December 2026, the
 * designer's question: Flip for something impressive). The brand's grid is
 * a calendar; the story told in three seconds:
 *
 *   1. the calendar draws itself — the cells appear on the cream
 *   2. the moments fill it — five photographs open in cells of different
 *      sizes, one after another
 *   3. one moment takes the whole screen — Flip grows the centre photo from
 *      its cell to the full hero (its real size changing, not a scale, so
 *      the photo stays uncropped-looking all the way), the others fade, the
 *      frame turns white, the veil comes, the words rise one by one
 *
 * The photo never changes size while it grows (1 December 2026: resized on
 * every frame, its crop was recomputed and it shook): it is laid out at the
 * full hero's size from the start, inside a frame that Flip grows, and only
 * a uniform scale — on the compositor — keeps it covering that frame.
 *
 * Reduced motion: the end state at once. Replayed by remounting (the test
 * page's button changes the key).
 */
/** sessionStorage key, and the class the layout's guard puts on <html>. */
const PLAYED_KEY = "moment-hero-played";
const PLAYED_CLASS = "hero-played";

export function FlipHeroReveal({
  main,
  photos,
  words,
  signature,
  once = false,
}: {
  main: Photo;
  /** Four small ones around it. */
  photos: Photo[];
  words: string[];
  signature: string;
  /**
   * The home (1 December 2026): played on the first visit of the session
   * only; afterwards the hero is shown as it ends, from the first paint (the
   * layout's guard sets `hero-played` on <html> before paint, globals.css).
   */
  once?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mainEl = q("[data-main]")[0] as HTMLElement;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const clip = q("[data-main-clip]")[0] as HTMLElement;
      const photo = q("[data-main-photo]")[0] as HTMLElement;
      // The scale at which the full-size photo just covers its frame.
      const fit = () => {
        const box = clip.getBoundingClientRect();
        const w = photo.offsetWidth || 1;
        const h = photo.offsetHeight || 1;
        return Math.max(box.width / w, box.height / h);
      };
      const coverFrame = () =>
        gsap.set(photo, { xPercent: -50, yPercent: -50, scale: fit() });

      const toFull = () => {
        mainEl.style.position = "absolute";
        mainEl.style.inset = "0";
        mainEl.style.gridColumn = "auto";
        mainEl.style.gridRow = "auto";
        mainEl.style.zIndex = "10";
        mainEl.style.padding = "0";
      };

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
      if (played) {
        // Shown as it ends: the CSS has it from the first paint; this only
        // covers a return to the home without a reload.
        document.documentElement.classList.add(PLAYED_CLASS);
        toFull();
        coverFrame();
        return;
      }

      if (reduce) {
        toFull();
        coverFrame();
        gsap.set(q("[data-cell], [data-small]"), { autoAlpha: 0 });
        gsap.set(q("[data-veil], [data-white-frame]"), { autoAlpha: 1 });
        gsap.set(q("[data-word], [data-sign]"), {
          y: 0,
          yPercent: 0,
          autoAlpha: 1,
        });
        return;
      }

      // The bar comes last (1 December 2026, the designer): hidden while
      // the calendar fills, in with the words.
      const header = document.querySelector("header");
      if (header) gsap.set(header, { autoAlpha: 0, y: -12 });

      gsap.set(q("[data-cell]"), { autoAlpha: 0 });
      coverFrame();
      gsap.set(q("[data-small], [data-main]"), {
        clipPath: "inset(100% 0% 0% 0%)",
      });
      gsap.set(q("[data-veil], [data-white-frame]"), { autoAlpha: 0 });
      // y: 0 — the CSS start state (globals.css) is read back as pixels.
      gsap.set(q("[data-word]"), { y: 0, yPercent: 110 });
      gsap.set(q("[data-sign]"), { autoAlpha: 0, y: 12 });

      let flipTween: gsap.core.Animation | null = null;
      const tl = gsap.timeline({ delay: 0.2 });

      // 1. The calendar draws itself, from the centre out.
      tl.to(q("[data-cell]"), {
        autoAlpha: 1,
        duration: 0.5,
        ease: "power1.out",
        stagger: { each: 0.006, from: "center", grid: "auto" },
      });

      // 2. The moments open, one after another, the main one in the middle
      //    of the run.
      tl.to(
        [
          q("[data-small]")[0],
          q("[data-small]")[1],
          mainEl,
          ...q("[data-small]").slice(2),
        ],
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.12,
        },
        "-=0.15",
      );

      // 3. One moment takes the screen.
      tl.add(() => {
        loadFlip().then((Flip) => {
          const state = Flip.getState(mainEl);
          const pad = getComputedStyle(mainEl).paddingTop;
          toFull();
          // The padding shrinks with the growth, not at once; both tweens
          // keep the photo covering the frame as it grows.
          gsap.fromTo(
            mainEl,
            { padding: pad },
            {
              padding: 0,
              duration: 1.3,
              ease: "expo.inOut",
              onUpdate: coverFrame,
            },
          );
          flipTween = Flip.from(state, {
            duration: 1.3,
            ease: "expo.inOut",
            onUpdate: coverFrame,
            onComplete: coverFrame,
          });
          // Flip has put the frame back to its small size this instant: the
          // photo follows now, not a frame later (a one-frame jolt).
          coverFrame();
        });
      }, "+=0.35");
      tl.to(
        q("[data-small]"),
        { autoAlpha: 0, scale: 0.94, duration: 0.6, ease: "power2.in" },
        "<",
      );
      tl.to(q("[data-cell]"), { autoAlpha: 0, duration: 0.6 }, "<+0.3");
      tl.to(q("[data-veil]"), { autoAlpha: 1, duration: 0.8 }, "<+0.5");
      tl.to(q("[data-white-frame]"), { autoAlpha: 1, duration: 0.6 }, "<");
      tl.to(
        q("[data-word]"),
        { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 },
        "<+0.2",
      );
      tl.to(
        q("[data-sign]"),
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.4",
      );
      if (header)
        tl.to(
          header,
          { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" },
          "<",
        );

      // Marked as played once it has run to the end (not at its start: in
      // development React mounts twice, and a reload halfway replays it).
      if (once)
        tl.eventCallback("onComplete", () => {
          try {
            sessionStorage.setItem(PLAYED_KEY, "1");
          } catch {
            // No storage: it plays every time.
          }
        });

      return () => {
        tl.kill();
        flipTween?.kill();
        if (header)
          gsap.set(header, { clearProps: "opacity,visibility,transform" });
      };
    },
    { scope: sectionRef, dependencies: [once] },
  );

  const cells: { c: number; r: number; className: string }[] = [];
  for (let r = 1; r <= ROWS; r++)
    for (let c = 2; c <= COLS + 1; c++)
      cells.push({
        c,
        r,
        className: cn(
          // The first row has no top rule of its own: the frame draws it on
          // the navbar's (1 December 2026: drawn here too, the two stacked
          // into a thick line under the bar).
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
      {/* The frame, sky on the cream; white once the photo is full. */}
      <CellGrid lineClassName="bg-sky" cells={false} readout={false} />

      {/* The calendar: its cells and the photographs in them. */}
      <div
        className="relative grid h-full [--hr:6] md:[--hr:8] lg:[--hr:5]"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          gridTemplateRows: "repeat(var(--hr), 1fr)",
          position: "static",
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
                className="object-cover"
              />
            </div>
          </div>
        ))}

        {/* Inset by the cell padding as the small ones, so no photo ever
            covers a rule (1 December 2026); the padding goes to 0 as it
            grows to the full hero. */}
        <div
          data-main
          className={cn("relative overflow-hidden p-(--v2-pad)", MAIN_PLACE)}
        >
          <div
            data-main-clip
            className="relative h-full w-full overflow-hidden"
          >
            {/* Laid out at the full hero's size, centred; scaled down to
                cover the frame while it is small. */}
            <div
              data-main-photo
              className="absolute top-1/2 left-1/2 will-change-transform"
              style={{
                width: "100vw",
                height: "calc(100svh - var(--announcement-h, 0px))",
                transform: "translate(-50%, -50%)",
              }}
            >
              <Image
                src={main}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* The veil, as the home's: a band under the navbar and a soft centre. */}
      <div
        data-veil
        aria-hidden
        className="pointer-events-none absolute inset-0 z-11"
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
      <div className="pointer-events-none absolute inset-0 z-13 flex flex-col items-center justify-center text-center">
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
