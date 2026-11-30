"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { useDictionary } from "@/components/LocaleProvider";
import type { AnalyticsItem } from "@/lib/analytics";
import type { ShopifyVariant } from "@/lib/shopify/queries";
import { cn } from "@/lib/utils";

type ProductPurchaseProps = {
  variants: ShopifyVariant[];
  /** The variant shown first (the first one for sale). */
  defaultVariantId: string | null;
  analyticsItem: AnalyticsItem;
  minimumQuantity: number;
  /** Rendered between the price and the size picker — the description. */
  children?: React.ReactNode;
};

/**
 * What the choice is called (28 November 2026). The option's own name from
 * Shopify — "Yaourt" for the Yoghurt Bowl — so a choice that is not a size is
 * not labelled "Taille". But a size keeps the site's own word, in the page's
 * language: Shopify sends the name as typed (in French), and "Taille" on the
 * Dutch page would have replaced "Maat".
 */
const SIZE_NAMES = new Set(["taille", "size", "maat", "format", "formaat"]);

function optionLabel(optionName: string | undefined, sizeWord: string) {
  const name = optionName?.trim();
  if (!name || SIZE_NAMES.has(name.toLowerCase())) return sizeWord;
  return name;
}

/** Shopify's placeholder title for a product without options. */
const DEFAULT_TITLE = "Default Title";

/**
 * The price, the size and Add to cart on a product page (26 November 2026).
 *
 * The site used to read only the first variant, so a salad set up in M and L
 * showed one price and could only be bought in one size. With two variants or
 * more, the sizes appear as buttons — named as in Shopify ("M", "L") — and the
 * price and the variant added to the cart follow the choice. A product without
 * options looks exactly as before.
 */
export function ProductPurchase({
  variants,
  defaultVariantId,
  analyticsItem,
  minimumQuantity,
  children,
}: ProductPurchaseProps) {
  const dict = useDictionary();
  const choices = variants.filter((variant) => variant.title !== DEFAULT_TITLE);
  const hasChoice = choices.length > 1;
  const [selectedId, setSelectedId] = useState(
    defaultVariantId ?? variants[0]?.id ?? null,
  );
  const selected =
    variants.find((variant) => variant.id === selectedId) ?? variants[0];

  return (
    <>
      <p className="text-body-small mt-4" aria-live="polite">
        {selected?.price}
        {/* On sale: the selected size's old price, struck through. */}
        {selected?.compareAtPrice && (
          <del className="ml-2 line-through opacity-50">{selected.compareAtPrice}</del>
        )}
      </p>

      {children}

      {hasChoice && (
        <fieldset className="mt-8">
          <legend className="text-label">
            {optionLabel(choices[0]?.optionName, dict.product.size)}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {choices.map((variant) => {
              const active = variant.id === selected?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={active}
                  disabled={!variant.availableForSale}
                  onClick={() => setSelectedId(variant.id)}
                  className={cn(
                    "text-label min-w-14 border border-sky px-4 py-2.5 transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40",
                    active ? "bg-sky" : "hover:bg-sky/30",
                  )}
                >
                  {variant.title}
                  <span className="font-archivo-light ml-2 normal-case opacity-70">
                    {variant.price}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <AddToCartButton
        // A new key per size: the stepper starts again at the minimum.
        key={selected?.id}
        variantId={selected?.id ?? null}
        available={selected?.availableForSale ?? false}
        analyticsItem={{
          ...analyticsItem,
          price: Number(selected?.priceAmount) || analyticsItem.price,
        }}
        minimumQuantity={minimumQuantity}
        className={hasChoice ? "mt-5" : "mt-8"}
      />
    </>
  );
}
