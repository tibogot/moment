"use client";

import { useDictionary, useLocale } from "@/components/LocaleProvider";

import { useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";
import { trackAddToCart, type AnalyticsItem } from "@/lib/analytics";
import { setCart } from "@/lib/cart-store";
import { interpolate } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  variantId: string | null;
  available: boolean;
  /** What analytics calls this product; omitted, nothing is tracked. */
  analyticsItem?: AnalyticsItem;
  /**
   * Fewest identical pieces the product can be ordered in. The stepper starts
   * here and does not go below it.
   */
  minimumQuantity?: number;
  className?: string;
};

export function AddToCartButton({
  variantId,
  available,
  analyticsItem,
  minimumQuantity = 1,
  className,
}: AddToCartButtonProps) {
  const locale = useLocale();
  const dict = useDictionary();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(minimumQuantity);

  const disabled = !variantId || !available || isPending;

  const handleClick = () => {
    if (!variantId) return;
    setError(null);

    startTransition(async () => {
      const result = await addToCart(locale, variantId, quantity);

      if (!result.ok) {
        setError(dict.errors[result.code]);
        return;
      }

      if (analyticsItem) trackAddToCart({ ...analyticsItem, quantity });
      setQuantity(minimumQuantity);
      // The mutation handed the new cart back, so the panel it is about to open
      // is already filled in — no refetch to wait on behind the slide-in.
      setCart(result.cart);
      window.dispatchEvent(new Event("cart-open"));
    });
  };

  const controlClass = cn(
    "border border-sky bg-sky transition-colors duration-500",
    disabled ? "opacity-40" : "hover:bg-cream",
  );

  return (
    <div className={className}>
      <div className="flex items-stretch gap-3">
        <div className={cn("flex shrink-0 items-stretch", controlClass)}>
          <button
            type="button"
            aria-label={dict.cart.decrease}
            disabled={disabled || quantity <= minimumQuantity}
            onClick={() =>
              setQuantity((current) => Math.max(minimumQuantity, current - 1))
            }
            className="text-caption px-3 py-2.5 transition-opacity hover:opacity-60 disabled:cursor-not-allowed"
          >
            −
          </button>
          <span className="text-caption flex min-w-8 items-center justify-center border-x border-sky px-3 py-2.5 text-center">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={dict.cart.increase}
            disabled={disabled}
            onClick={() => setQuantity((current) => current + 1)}
            className="text-caption px-3 py-2.5 transition-opacity hover:opacity-60 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={disabled}
          className={cn(
            "min-w-0 flex-1 px-3 py-2.5",
            // The site's button hover: the cream slides in from the left
            // (1 December 2026); the stepper beside it keeps its fade.
            "border border-sky",
            disabled ? "cursor-not-allowed bg-sky opacity-40" : "cta-slide",
          )}
        >
          <span className="text-button inline-flex w-full items-center justify-center">
            {!available
              ? dict.product.soldOut
              : isPending
                ? dict.product.adding
                : dict.product.addToCart}
          </span>
        </button>
      </div>
      {minimumQuantity > 1 && (
        <p className="text-body-small mt-3 opacity-70">
          {interpolate(dict.product.minimumHint, { minimum: minimumQuantity })}
        </p>
      )}

      {error && <p className="text-body-small mt-3 text-black">{error}</p>}
    </div>
  );
}
