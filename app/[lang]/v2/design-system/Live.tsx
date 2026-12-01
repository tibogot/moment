"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Readouts measured in the browser, so the design system shows what the
 * site renders now: change a style in globals.css and the page follows.
 */

function useResize(callback: () => void) {
  useEffect(() => {
    callback();
    window.addEventListener("resize", callback);
    document.fonts?.ready.then(callback);
    return () => window.removeEventListener("resize", callback);
    // The callback reads refs only; run once and on resize.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const FONT_NAMES: [RegExp, string][] = [
  [/narrow/i, "Owners Narrow Bold"],
  [/medium/i, "Owners Medium"],
  [/archivo/i, "Archivo Light"],
];

function fontName(family: string) {
  return (
    FONT_NAMES.find(([re]) => re.test(family))?.[1] ?? family.split(",")[0]
  );
}

const px = (value: string) => `${Math.round(parseFloat(value) * 10) / 10}px`;

/** A type specimen and its computed font, size, line height and tracking. */
export function TypeSpec({
  className,
  name,
  usage,
  children,
}: {
  className: string;
  name: string;
  usage: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [info, setInfo] = useState("");
  useResize(() => {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const lh =
      cs.lineHeight === "normal"
        ? "normal"
        : (parseFloat(cs.lineHeight) / size).toFixed(2);
    const ls =
      cs.letterSpacing === "normal"
        ? "0"
        : `${(parseFloat(cs.letterSpacing) / size).toFixed(3)}em`;
    setInfo(
      `${fontName(cs.fontFamily)} · ${px(cs.fontSize)} · interligne ${lh} · approche ${ls}${cs.textTransform === "uppercase" ? " · capitales" : ""}`,
    );
  });
  return (
    <div className="grid min-w-0 gap-3 border-t border-sky py-[3svh] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-x-(--grid-gutter)">
      <div className="min-w-0">
        <p className="text-label">{name}</p>
        <p className="text-body-small mt-2 text-black/70">{usage}</p>
        <p className="text-caption mt-2 text-black/70 tabular-nums">
          <code>.{className}</code>
          <br />
          {info}
        </p>
      </div>
      <p ref={ref} className={`${className} min-w-0 wrap-break-word`}>
        {children}
      </p>
    </div>
  );
}

/** A grid token, its value now and a bar of that size. */
export function TokenSpec({
  token,
  name,
  usage,
  bar = true,
}: {
  token: string;
  name: string;
  usage: string;
  bar?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState("");
  const [width, setWidth] = useState(0);
  useResize(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.getBoundingClientRect().width;
    setWidth(w);
    setValue(`${Math.round(w * 10) / 10}px`);
  });
  return (
    <div className="grid min-w-0 items-center gap-3 border-t border-sky py-[2svh] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] md:gap-x-(--grid-gutter)">
      <div>
        <p className="text-label">{name}</p>
        <p className="text-caption mt-1 text-black/70">
          <code>{token}</code>
        </p>
      </div>
      <p className="text-body-small text-black/70">{usage}</p>
      <div className="flex items-center gap-4">
        {/* Measured: a block as wide as the token. */}
        <span
          ref={ref}
          aria-hidden
          className={bar ? "block h-6 shrink-0 bg-sky" : "block h-0"}
          style={{ width: `var(${token})` }}
        />
        <span className="text-label tabular-nums">{width ? value : ""}</span>
      </div>
    </div>
  );
}

/** The grid's columns now: how many, how wide. */
export function GridReadout() {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  useResize(() => {
    const el = ref.current;
    if (!el) return;
    const cols = getComputedStyle(el).getPropertyValue("--s-cols").trim();
    const cell = el.querySelector("span")?.getBoundingClientRect();
    if (!cell) return;
    setText(
      `${cols} colonnes à ${window.innerWidth}px de large · cellule ${Math.round(cell.width)} × ${Math.round(cell.height)}px (3/4)`,
    );
  });
  return (
    <div ref={ref}>
      <span
        aria-hidden
        className="block"
        style={{ width: "var(--s-cell-w)", height: "var(--s-cell-h)" }}
      />
      <p className="text-label tabular-nums -mt-[var(--s-cell-h)]">{text}</p>
    </div>
  );
}
