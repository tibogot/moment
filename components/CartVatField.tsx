"use client";

import { useId, useState, useTransition } from "react";
import { setVatNumber } from "@/app/actions/cart";
import { useDictionary, useLocale } from "@/components/LocaleProvider";
import { refreshCart } from "@/lib/cart-store";
import { VAT_NUMBER_MAX } from "@/lib/delivery/order-preferences";

/**
 * A company's VAT number, for the invoice (30 November 2026): Moment invoices
 * businesses from Falco, its accounting software, not from Shopify, and the
 * number has to be on the order to get there. Optional and folded away — most
 * orders are not a company's — and saved as a cart attribute when the field
 * is left, so it lands on the order page in the Shopify admin beside the
 * delivery details (the hosted checkout cannot add a field of its own).
 */
export function CartVatField({ initial }: { initial: string | null }) {
  const t = useDictionary().cart;
  const locale = useLocale();
  const id = useId();
  const [open, setOpen] = useState(Boolean(initial));
  const [value, setValue] = useState(initial ?? "");
  const [saved, setSaved] = useState<string | null>(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const save = () => {
    const next = value.trim();
    if (next === (saved ?? "")) return;
    setFailed(false);
    startTransition(async () => {
      const result = await setVatNumber(locale, next);
      if (!result.ok) {
        setFailed(true);
        return;
      }
      setSaved(result.vat);
      setValue(result.vat ?? "");
      void refreshCart();
    });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-body-small mt-4 underline underline-offset-2 transition-opacity hover:opacity-60"
      >
        {t.vatToggle}
      </button>
    );
  }

  return (
    <div className="mt-4">
      <label htmlFor={id} className="text-label block">
        {t.vatLabel}
      </label>
      <input
        id={id}
        name="vat"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            save();
          }
        }}
        maxLength={VAT_NUMBER_MAX}
        autoComplete="off"
        placeholder={t.vatPlaceholder}
        className="text-body-small mt-2 block w-full border border-sky bg-transparent px-3 py-2.5 outline-none placeholder:text-black/50 focus:bg-sky/20"
      />
      <p className="text-body-small mt-1.5 opacity-70" aria-live="polite">
        {failed
          ? t.vatFailed
          : pending
            ? t.vatSaving
            : saved
              ? t.vatSaved
              : t.vatHint}
      </p>
    </div>
  );
}
