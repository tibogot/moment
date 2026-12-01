import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { CellGrid } from "@/components/v2/CellGrid";
import { cn } from "@/lib/utils";

/**
 * Lab: the call to action's hover (1 December 2026, the designer: "more
 * like the block reveal, the colour sliding in from the left"). Today's
 * button, then three versions of the slide (globals.css, .cta-slide), each
 * on cream and on sky. Not linked, not indexed; bench labels in French only.
 */
export const metadata: Metadata = {
  title: "v2 — CTA",
  robots: { index: false, follow: false },
};

const VARIANTS = [
  {
    key: "now",
    name: "Actuel",
    note: "Le fond passe du bleu au crème en fondu (0,5 s).",
  },
  {
    key: "slide",
    name: "A — Glisse crème",
    note: "Le crème entre par la gauche, ressort par la droite. Courbe de la révélation des titres.",
  },
  {
    key: "ink",
    name: "B — Glisse noire",
    note: "Le noir entre par la gauche, le texte passe en crème.",
  },
  {
    key: "block",
    name: "C — Bloc",
    note: "Un bloc noir traverse le bouton de gauche à droite, comme sur les titres ; derrière lui, le bouton est crème.",
  },
] as const;

function Cta({
  variant,
  label,
  sky,
}: {
  variant: string;
  label: string;
  sky: boolean;
}) {
  if (variant === "now")
    return (
      <Link href="#" className="group inline-flex">
        <span
          className={cn(
            "border px-3 py-2.5 transition-colors duration-500",
            sky
              ? "border-cream bg-cream group-hover:bg-sky"
              : "border-sky bg-sky group-hover:bg-cream",
          )}
        >
          <span className="text-button inline-flex items-center gap-2">
            {label}
            <span
              className="transition-transform duration-500 group-hover:translate-x-1.5"
              aria-hidden
            >
              &rarr;
            </span>
          </span>
        </span>
      </Link>
    );
  return (
    <Link
      href="#"
      className={cn(
        "cta-slide inline-flex items-center border px-3 py-3.5",
        variant === "ink" && "cta-ink",
        variant === "block" && "cta-block",
      )}
    >
      <span className="text-button inline-flex items-center gap-2">
        {label}
        <span data-cta-arrow aria-hidden>
          &rarr;
        </span>
      </span>
    </Link>
  );
}

export default function CtaLab() {
  return (
    <>
      <div className="v2">
        {(["cream", "sky"] as const).map((tone) => (
          <section
            key={tone}
            className={cn(
              "relative w-full",
              tone === "sky" ? "cta-on-sky bg-sky" : "bg-cream",
            )}
            style={{
              paddingTop: tone === "cream" ? "var(--grid-band)" : undefined,
            }}
          >
            <CellGrid
              lineClassName={tone === "sky" ? "bg-cream" : "bg-sky"}
              bands={false}
              cells={false}
              readout={false}
              subdivide={2}
            />
            <div
              className="relative grid gap-y-[6svh] py-[8svh]"
              style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
            >
              <h1 className="text-label col-[2/-2] px-(--v2-pad)">
                CTA — survol · fond {tone === "sky" ? "bleu" : "crème"}
              </h1>
              <div className="col-[2/-2] grid gap-y-[6svh] md:grid-cols-2 lg:grid-cols-4">
                {VARIANTS.map((v) => (
                  <div
                    key={v.key}
                    data-variant={v.key}
                    className="grid min-w-0 content-start gap-4 px-(--v2-pad)"
                  >
                    <p className="text-heading">{v.name}</p>
                    <div className="flex flex-col items-start gap-3">
                      <Cta
                        variant={v.key}
                        sky={tone === "sky"}
                        label="Choisir vos plats"
                      />
                      <Cta
                        variant={v.key}
                        sky={tone === "sky"}
                        label="Nous contacter"
                      />
                    </div>
                    <p className="text-body-small max-w-[36ch]">{v.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
      <Footer />
    </>
  );
}
