"use client";

import { useEffect, useId, useRef } from "react";
import { BELGIUM_MAP } from "@/lib/belgium-map";

type BelgiumMapProps = {
  /** The delivery bands' outer radii, in km, from the live zone table. */
  radiiKm: number[];
  /** "{km} km": a ring's label. */
  ringLabel: string;
  /** What the map shows, for screen readers. */
  label: string;
  /** "Notre atelier, Forest", beside the dot. */
  atelierLabel: string;
};

/**
 * Belgium with Moment's delivery zones (30 November 2026, the shop's
 * "Livraison partout en Belgique" section): the country's outline in the
 * grid's rule, the atelier in Forest, and one ring per delivery band around
 * it — 10, 25, 50 and 70 km in the owners' table — clipped to the border, so
 * the map says how far each fee reaches inside the country.
 *
 * When it scrolls into view the outline draws itself, the rings open from
 * the atelier one after another and the atelier's dot starts to pulse
 * (globals.css, `.be-map`). Without JavaScript, or with reduced motion,
 * everything is simply there.
 */
export function BelgiumMap({
  radiiKm,
  ringLabel,
  label,
  atelierLabel,
}: BelgiumMapProps) {
  const ref = useRef<SVGSVGElement>(null);
  const clipId = `be-clip-${useId().replace(/:/g, "")}`;
  const { atelier, pxPerKm } = BELGIUM_MAP;
  const radii = [...new Set(radiiKm.filter((km) => km > 0))].sort(
    (a, b) => a - b,
  );

  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Attributes on the element, not state: the CSS plays from them, and
    // nothing in the markup depends on them.
    svg.dataset.armed = "";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        svg.dataset.in = "";
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox={BELGIUM_MAP.viewBox}
      role="img"
      aria-label={label}
      className="be-map block h-auto w-full overflow-visible"
      style={
        {
          "--be-x": `${atelier.x}px`,
          "--be-y": `${atelier.y}px`,
        } as React.CSSProperties
      }
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BELGIUM_MAP.path} />
        </clipPath>
      </defs>

      {/* The bands, inside the border: the nearest the most filled. */}
      <g clipPath={`url(#${clipId})`}>
        {[...radii].reverse().map((km, index) => (
          <circle
            key={km}
            className="be-ring"
            cx={atelier.x}
            cy={atelier.y}
            r={km * pxPerKm}
            fill="var(--palette-line)"
            fillOpacity={0.12}
            stroke="var(--palette-line)"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            style={
              { "--be-i": radii.length - 1 - index } as React.CSSProperties
            }
          />
        ))}
      </g>

      {/* The country. */}
      <path
        className="be-outline"
        d={BELGIUM_MAP.path}
        fill="none"
        stroke="var(--palette-line)"
        strokeWidth={1.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />

      {/* The rings' distances, on their top edge. */}
      {radii.map((km, index) => {
        const y = atelier.y - km * pxPerKm;
        return (
          <text
            key={km}
            className="be-label be-text"
            x={atelier.x}
            y={y - 8}
            textAnchor="middle"
            fill="var(--color-black)"
            style={{ "--be-i": index } as React.CSSProperties}
          >
            {ringLabel.replace("{km}", String(km))}
          </text>
        );
      })}

      {/* The atelier: a dot, and its pulse. */}
      <circle
        className="be-pulse"
        cx={atelier.x}
        cy={atelier.y}
        r={14}
        fill="none"
        stroke="var(--color-black)"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={atelier.x} cy={atelier.y} r={7} fill="var(--color-black)" />
      <text
        className="be-text"
        x={atelier.x + 18}
        y={atelier.y + 7}
        fill="var(--color-black)"
      >
        {atelierLabel}
      </text>
    </svg>
  );
}
