"use client";

import { type ComponentProps, useState } from "react";
import { FlipHeroReveal } from "@/components/v2/FlipHeroReveal";

/**
 * The reveal and a button to play it again (test page only): remounting it
 * starts the timeline from the top. The label is the bench's own, not a
 * visitor's — test pages are not translated.
 */
export function FlipHeroBench(props: ComponentProps<typeof FlipHeroReveal>) {
  const [run, setRun] = useState(0);
  return (
    <>
      <FlipHeroReveal key={run} {...props} />
      <button
        type="button"
        onClick={() => {
          window.scrollTo({ top: 0 });
          setRun((n) => n + 1);
        }}
        className="text-button fixed right-6 bottom-6 z-50 border border-sky bg-sky px-3 py-2.5 transition-colors duration-500 hover:bg-cream"
      >
        Rejouer ↺
      </button>
    </>
  );
}
