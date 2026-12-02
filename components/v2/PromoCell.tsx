"use client";

import Image, { type StaticImageData } from "next/image";
import { useActionState } from "react";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { useLocale } from "@/components/LocaleProvider";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { LabelMark } from "@/components/v2/LabelMark";
import { HONEYPOT_FIELD } from "@/lib/contact";
import { cn } from "@/lib/utils";

type Copy = { label: string; title: string; body: string };

type NewsletterCopy = {
  placeholder: string;
  submit: string;
  success: string;
  error: string;
};

export type PromoCellProps =
  /** A product or a season: a photo, the words over a cream title block. */
  | {
      variant: "season";
      copy: Copy & { cta: string };
      href: string;
      image: StaticImageData | string;
      sizes: string;
    }
  /** The newsletter sign-up, in the card itself: sky. */
  | { variant: "newsletter"; copy: Copy; form: NewsletterCopy }
  /** A piece of advice: black, the sentence large, a link under it. */
  | { variant: "advice"; copy: Copy & { cta: string }; href: string };

/**
 * A promo card among the products (2 December 2026, a lab of the designer's
 * idea: what many shops slip between their products — a season, the
 * newsletter, a piece of advice). Exactly a product card's box (ProductCell):
 * whole cells, framed, inset by the padding, so it takes a card's place in
 * the shop grid or a carousel without moving a line.
 *
 * On a phone it spans the two cards of a row (give its `li` `col-span-2
 * md:col-span-1`): at one 2-cell card the words did not fit.
 *
 * Texts in the dictionaries for now (`promo`); Studio fields once the design
 * is settled.
 */
export function PromoCell(props: PromoCellProps) {
  return (
    <div className="h-full p-(--v2-pad)">
      {props.variant === "season" ? (
        <SeasonCard {...props} />
      ) : props.variant === "newsletter" ? (
        <NewsletterCard {...props} />
      ) : (
        <AdviceCard {...props} />
      )}
    </div>
  );
}

function Label({ text, onSky }: { text: string; onSky?: boolean }) {
  return (
    <p className="text-label flex items-baseline gap-2">
      <LabelMark onSky={onSky} />
      {text}
    </p>
  );
}

function Arrow() {
  return (
    <span
      aria-hidden
      className="transition-transform duration-500 group-hover:translate-x-1.5"
    >
      &rarr;
    </span>
  );
}

function SeasonCard({
  copy,
  href,
  image,
  sizes,
}: Extract<PromoCellProps, { variant: "season" }>) {
  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden border border-sky bg-cream"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      {/* The words on a cream block at the foot, inset like a card's photo,
          so the photo keeps the box and the type never sits on it. */}
      <div className="relative mt-auto m-(--v2-pad) bg-cream p-(--v2-pad)">
        <Label text={copy.label} />
        <h3 className="text-card-title mt-3">{copy.title}</h3>
        <p className="text-body-small mt-2 max-md:hidden">{copy.body}</p>
        <p className="text-button mt-4 inline-flex items-center gap-2">
          {copy.cta}
          <Arrow />
        </p>
      </div>
    </Link>
  );
}

function AdviceCard({
  copy,
  href,
}: Extract<PromoCellProps, { variant: "advice" }>) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col border border-black bg-black p-(--v2-pad) text-cream"
    >
      <Label text={copy.label} />
      <h3 className="text-heading mt-auto text-balance">{copy.title}</h3>
      <p className="text-body-small mt-3 text-cream/80">{copy.body}</p>
      <p className="text-button mt-6 inline-flex items-center gap-2">
        {copy.cta}
        <Arrow />
      </p>
    </Link>
  );
}

function NewsletterCard({
  copy,
  form,
}: Extract<PromoCellProps, { variant: "newsletter" }>) {
  const [state, formAction, isPending] = useActionState(
    subscribeToNewsletter,
    "idle",
  );
  const locale = useLocale();

  return (
    <div className="flex h-full flex-col border border-sky bg-sky p-(--v2-pad) text-black">
      <Label text={copy.label} onSky />
      <h3 className="text-heading mt-auto text-balance">{copy.title}</h3>
      <p className="text-body-small mt-3">{copy.body}</p>

      {state === "success" ? (
        <p role="status" className="text-body-small mt-6">
          {form.success}
        </p>
      ) : (
        <>
          <form
            action={formAction}
            className="mt-6 flex w-full items-stretch border border-cream bg-cream"
          >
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
            <label className="sr-only" htmlFor="promo-newsletter-email">
              {form.placeholder}
            </label>
            <input
              id="promo-newsletter-email"
              type="email"
              name="email"
              required
              autoComplete="email"
              aria-invalid={state === "error" || undefined}
              placeholder={form.placeholder}
              // text-body-small is 16px: smaller, and iOS zooms into the field.
              className="text-body-small min-w-0 flex-1 bg-transparent px-3 py-2.5 text-black outline-none placeholder:text-black/40"
            />
            <button
              type="submit"
              disabled={isPending}
              className={cn(
                "text-button shrink-0 bg-black px-3 py-2.5 text-cream transition-opacity duration-500 hover:opacity-80",
                "disabled:cursor-wait disabled:opacity-60",
              )}
            >
              {form.submit}
            </button>
          </form>
          {state === "error" && (
            <p role="alert" className="text-body-small mt-3">
              {form.error}
            </p>
          )}
        </>
      )}
    </div>
  );
}
