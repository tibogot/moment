"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * A title whose words rise one by one out of their own line, as the words at
 * the end of the home's reveal (2 December 2026, a trial for the pages with a
 * photo hero: the home's family without its long intro). Under a second; the
 * photo is there from the start, only the words arrive.
 *
 * The start state is in CSS (`.reveal-js [data-rise-word]`, globals.css), so
 * nothing flashes before the script runs, and without the script the words
 * simply stand. Reduced motion: the words at once. `[data-rise-after]` in the
 * same section (the sentence beside the title) fades in after the words.
 */
export function RiseWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const words = root.querySelectorAll("[data-rise-word]");
      const after = root
        .closest("section")
        ?.querySelectorAll("[data-rise-after]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(words, { y: 0, yPercent: 0 });
        if (after) gsap.set(after, { autoAlpha: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo(
        words,
        // y: 0 — the CSS start state is read back as pixels.
        { y: 0, yPercent: 110 },
        { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.06 },
      );
      if (after?.length)
        tl.fromTo(
          after,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
          "-=0.5",
        );
      return () => tl.kill();
    },
    { scope: ref },
  );

  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span ref={ref}>
      {words.map((word, index) => (
        <span key={index}>
          {/* Clipped at the line, with room above for capital accents. */}
          <span className="inline-block overflow-hidden pt-[0.15em] -mt-[0.15em] align-bottom">
            <span data-rise-word className="inline-block">
              {word}
            </span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
