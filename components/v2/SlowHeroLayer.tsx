"use client";

import { useGSAP } from "@gsap/react";
import { type ReactNode, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * How far the hero's content falls behind while the page scrolls past it,
 * as a share of the hero's height: at 40 it rises at 60% of the page's
 * speed, and the intro under it comes up over it.
 */
const LAG = 40;

/**
 * The slow hero (30 November 2026, a trial): a layer of the hero — the
 * photograph and its veil, or the slogan — that rises slower than the page
 * as it scrolls away, the section clipping it, so the next section seems to
 * slide up over the hero. The frame's rules are not in a layer: they stay
 * with the page, so the navbar's rule does not come loose.
 *
 * Every layer of a hero gets the same tween, on the same scroll, so they
 * move as one. Transform only (the compositor), scrubbed to the scroll;
 * nothing under reduced motion.
 */
export function SlowHeroLayer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const layer = ref.current;
      const section = layer?.closest("section");
      if (!layer || !section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const tween = gsap.to(layer, {
        yPercent: LAG,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className={`absolute inset-0 will-change-transform ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
