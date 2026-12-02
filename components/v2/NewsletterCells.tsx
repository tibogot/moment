"use client";

import { useActionState } from "react";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { CellGrid } from "@/components/v2/CellGrid";
import { useLocale } from "@/components/LocaleProvider";
import { HONEYPOT_FIELD } from "@/lib/contact";

type NewsletterCellsProps = {
  copy: {
    headline: string;
    body: string;
    formLabel: string;
    placeholder: string;
    submit: string;
    success: string;
    error: string;
  };
};

/**
 * The newsletter sign-up on the 16 / 12 / 4 grid — a first version, to be
 * redesigned (26 November 2026). The v1 home's NewsletterSection, same form
 * and same action, on the page grid in sky.
 *
 * Where a sign-up goes (30 November 2026): a Shopify customer subscribed to
 * email marketing, for Shopify Email — or, if Shopify cannot take it, an
 * e-mail in the kitchen's inbox (`subscribeToNewsletter`).
 *
 *   desktop  headline and text cells 1–7; the form cells 10–16
 *   tablet   headline and text cells 1–6; the form cells 7–12
 *   phone    one under the other, across the 4 cells
 */
export function NewsletterCells({ copy }: NewsletterCellsProps) {
  const [state, formAction, isPending] = useActionState(
    subscribeToNewsletter,
    "idle",
  );
  const locale = useLocale();

  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative w-full bg-sky"
    >
      <CellGrid
        lineClassName="bg-cream/60"
        bands={false}
        cells={false}
        readout={false}
        subdivide={2}
      />
      <div
        className="relative grid gap-y-[5svh] py-(--space-section) md:py-(--s-cell-h)"
        style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
      >
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_6] lg:col-[2/span_7]">
          <h2
            id="newsletter-title"
            className="text-title text-balance text-black"
          >
            {copy.headline}
          </h2>
          <p className="text-body mt-5 max-w-[46ch] text-black">{copy.body}</p>
        </div>

        <div className="col-[2/span_4] min-w-0 self-end px-(--v2-pad) md:col-[8/span_6] lg:col-[11/span_7]">
          <p className="text-label">{copy.formLabel}</p>

          {state === "success" ? (
            <p role="status" className="text-body mt-4">
              {copy.success}
            </p>
          ) : (
            <>
              <form
                action={formAction}
                className="mt-3 flex w-full items-stretch border border-cream bg-cream"
              >
                {/* The visitor's language, kept on their Shopify customer. */}
                <input type="hidden" name="locale" value={locale} />
                {/* Off-screen and out of the tab order — see HONEYPOT_FIELD. */}
                <input
                  type="text"
                  name={HONEYPOT_FIELD}
                  tabIndex={-1}
                  autoComplete="off"
                  className="sr-only"
                  aria-hidden
                />
                <label className="sr-only" htmlFor="newsletter-cells-email">
                  {copy.placeholder}
                </label>
                <input
                  id="newsletter-cells-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  aria-invalid={state === "error" || undefined}
                  aria-describedby={
                    state === "error" ? "newsletter-cells-error" : undefined
                  }
                  placeholder={copy.placeholder}
                  className="text-body-small min-w-0 flex-1 bg-transparent px-3 py-3 text-black outline-none placeholder:text-black/40 md:px-4"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="text-button shrink-0 bg-black px-4 py-3 text-cream transition-opacity duration-500 hover:opacity-80 disabled:cursor-wait disabled:opacity-60 md:px-5"
                >
                  {copy.submit}
                </button>
              </form>
              {state === "error" && (
                <p
                  id="newsletter-cells-error"
                  role="alert"
                  className="text-body-small mt-3"
                >
                  {copy.error}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
