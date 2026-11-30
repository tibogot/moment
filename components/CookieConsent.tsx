"use client";

import { LocaleLink as Link } from "@/components/LocaleLink";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ENABLED_CONSENT_CATEGORIES } from "@/lib/consent/categories";
import { useDictionary } from "@/components/LocaleProvider";
import {
  acceptAllConsent,
  getConsentSnapshot,
  getPreferencesOpenSnapshot,
  getServerConsentSnapshot,
  getServerPreferencesOpenSnapshot,
  openCookiePreferences,
  rejectAllConsent,
  saveConsent,
  setPreferencesOpen,
  subscribeConsent,
} from "@/lib/consent/store";
import type { ConsentCategory, ConsentChoices } from "@/lib/consent/types";
import { routes } from "@/lib/routes";
import { useIsClient } from "@/lib/hooks/useIsClient";
import { useOverlayScrollLock } from "@/lib/hooks/useOverlayScrollLock";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import { cn } from "@/lib/utils";

/**
 * Two designs, side by side until one is chosen (30 November 2026):
 *
 * 1  the strip across the foot of the screen, three framed buttons
 * 2  on the grid: a card on the cells, bottom left (6 of 16, 7 of 12, the
 *    4 on a phone) — a sky label row with "Gérer", the text, then Refuser
 *    and Accepter as two equal cells of the same weight (the APD wants
 *    refusing as easy as accepting). The preferences the same card, wider,
 *    each category a row.
 *
 * See them on any page with `?cookies-preview=1` or `=2`.
 */
type Variant = 1 | 2;

/** The live version. Set it to 2 once chosen, and drop the other. */
const LIVE_VARIANT: Variant = 1;

type Categories = readonly ConsentCategory[];

function CookieCtaButton({
  children,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="group inline-block border border-sky bg-sky px-3 py-2.5 transition-colors duration-500 hover:bg-cream"
    >
      <span className="text-button inline-flex items-center gap-2">
        {children}
        <span
          className="transition-transform duration-500 group-hover:translate-x-1.5"
          aria-hidden
        >
          &rarr;
        </span>
      </span>
    </button>
  );
}

/** A cell-wide button of version 2: the label left, the arrow right. */
function CellButton({
  children,
  onClick,
  filled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  filled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group text-button flex items-center justify-between gap-2 border-sky px-(--v2-pad) text-left transition-colors duration-500 not-last:border-r",
        filled ? "bg-sky hover:bg-cream" : "hover:bg-sky",
      )}
    >
      {children}
      <span
        className="transition-transform duration-500 group-hover:translate-x-1.5"
        aria-hidden
      >
        &rarr;
      </span>
    </button>
  );
}

function choicesFromConsent(
  consent: ReturnType<typeof getConsentSnapshot>,
): ConsentChoices {
  return {
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
  };
}

function CookiePreferencesPanel({
  consent,
  categories,
  variant,
  onClose,
  onSave,
}: {
  consent: ReturnType<typeof getConsentSnapshot>;
  categories: Categories;
  variant: Variant;
  onClose: () => void;
  onSave: (choices: ConsentChoices) => void;
}) {
  const t = useDictionary().cookies;
  const [draft, setDraft] = useState(() => choicesFromConsent(consent));
  const dialogRef = useRef<HTMLDivElement>(null);

  // Mounted only while open, so "open" is simply true for its lifetime.
  useDialogFocus(dialogRef, true, { onEscape: onClose });

  const toggle = (id: ConsentCategory) => (
    <span
      className={cn(
        "text-button shrink-0 border border-sky px-3 py-2.5 transition-colors duration-300",
        "has-checked:border-black has-checked:bg-black has-checked:text-cream",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black",
      )}
    >
      <input
        type="checkbox"
        checked={draft[id]}
        onChange={(event) =>
          setDraft((current) => ({
            ...current,
            [id]: event.target.checked,
          }))
        }
        className="sr-only"
      />
      {draft[id] ? t.on : t.off}
    </span>
  );

  if (variant === 2) {
    return (
      <div className="v2 fixed inset-0 z-95 grid grid-cols-(--s-grid-columns) content-end pb-(--v2-pad)">
        <button
          type="button"
          className="overlay-veil absolute inset-0"
          aria-label={t.closeLabel}
          onClick={onClose}
        />

        <div
          ref={dialogRef}
          className="relative col-[2/-2] max-h-[calc(100svh-2*var(--v2-pad))] overflow-y-auto border border-sky bg-cream md:col-[2/span_8] lg:col-[2/span_7]"
          role="dialog"
          aria-modal="true"
          aria-label={t.prefsLabel}
          data-lenis-prevent
        >
          <div className="flex h-[calc(var(--s-cell-h)*0.5)] items-center justify-between border-b border-sky bg-sky px-(--v2-pad)">
            <h2 className="text-label">{t.prefsTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="text-label -mr-2 p-2 transition-opacity hover:opacity-60"
            >
              &times;
            </button>
          </div>

          <p className="text-body-small p-(--v2-pad)">{t.prefsBody}</p>

          <ul className="border-t border-sky">
            <li className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-sky p-(--v2-pad)">
              <div>
                <p className="text-label">{t.necessaryTitle}</p>
                <p className="text-body-small mt-2">{t.necessaryBody}</p>
              </div>
              <span className="text-fine text-black/50">{t.alwaysOn}</span>
            </li>
            {categories.map((id) => (
              <li key={id} className="border-b border-sky">
                <label className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-4 p-(--v2-pad)">
                  <span>
                    <span className="text-label">
                      {t.categories[id].title}
                    </span>
                    <span className="text-body-small mt-2 block">
                      {t.categories[id].description}
                    </span>
                  </span>
                  {toggle(id)}
                </label>
              </li>
            ))}
          </ul>

          <div className="grid h-[calc(var(--s-cell-h)*0.5)] grid-cols-2">
            <CellButton onClick={onClose}>{t.cancel}</CellButton>
            <CellButton onClick={() => onSave(draft)} filled>
              {t.save}
            </CellButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-95 flex items-end justify-center md:items-center md:p-6">
      <button
        type="button"
        className="overlay-veil absolute inset-0"
        aria-label={t.closeLabel}
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        className="relative max-h-[90svh] w-full overflow-y-auto border-t border-sky bg-cream md:max-w-lg md:border"
        role="dialog"
        aria-modal="true"
        aria-label={t.prefsLabel}
        data-lenis-prevent
      >
        <div className="border-b border-sky px-(--grid-gutter) py-5">
          <h2 className="text-label">{t.prefsTitle}</h2>
          <p className="text-body-small mt-2">{t.prefsBody}</p>
        </div>

        <ul className="divide-y divide-sky">
          <li className="px-(--grid-gutter) py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-label">{t.necessaryTitle}</p>
                <p className="text-body-small mt-2">{t.necessaryBody}</p>
              </div>
              <span className="text-fine shrink-0 text-black/50">
                {t.alwaysOn}
              </span>
            </div>
          </li>

          {categories.map((id) => (
            <li key={id} className="px-(--grid-gutter) py-5">
              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="text-label">{t.categories[id].title}</span>
                  <span className="text-body-small mt-2 block">
                    {t.categories[id].description}
                  </span>
                </span>
                {toggle(id)}
              </label>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 border-t border-sky px-(--grid-gutter) py-5">
          <CookieCtaButton onClick={onClose}>{t.cancel}</CookieCtaButton>
          <CookieCtaButton onClick={() => onSave(draft)}>
            {t.save}
          </CookieCtaButton>
        </div>
      </div>
    </div>
  );
}

function CookieBanner({
  variant,
  onManage,
  onReject,
  onAccept,
}: {
  variant: Variant;
  onManage: () => void;
  onReject: () => void;
  onAccept: () => void;
}) {
  const t = useDictionary().cookies;

  const links = (
    <>
      <Link
        href={routes.cookies}
        className="underline underline-offset-2 transition-opacity hover:opacity-60"
      >
        {t.policy}
      </Link>
      {" · "}
      <Link
        href={routes.privacy}
        className="underline underline-offset-2 transition-opacity hover:opacity-60"
      >
        {t.privacy}
      </Link>
    </>
  );

  if (variant === 2) {
    return (
      <div className="v2 pointer-events-none fixed inset-x-0 bottom-0 z-90 grid grid-cols-(--s-grid-columns) pb-(--v2-pad)">
        <div
          className="pointer-events-auto col-[2/-2] border border-sky bg-cream md:col-[2/span_7] lg:col-[2/span_6]"
          role="dialog"
          aria-label={t.bannerLabel}
        >
          <div className="flex h-[calc(var(--s-cell-h)*0.5)] items-center justify-between border-b border-sky bg-sky px-(--v2-pad)">
            <p className="text-label">{t.title}</p>
            <button
              type="button"
              onClick={onManage}
              className="text-label underline underline-offset-2 transition-opacity hover:opacity-60"
            >
              {t.manage}
            </button>
          </div>
          <p className="text-body-small p-(--v2-pad)">
            {t.body} {links}
          </p>
          {/* The same weight for both: refusing as easy as accepting. */}
          <div className="grid h-[calc(var(--s-cell-h)*0.5)] grid-cols-2 border-t border-sky">
            <CellButton onClick={onReject}>{t.reject}</CellButton>
            <CellButton onClick={onAccept}>{t.acceptAll}</CellButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-90 border-t border-sky bg-cream"
      role="dialog"
      aria-label={t.bannerLabel}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-(--grid-inset) py-5 md:flex-row md:items-end md:justify-between md:gap-8 md:py-6">
        <div className="max-w-xl">
          <p className="text-label">{t.title}</p>
          <p className="text-body-small mt-2">
            {t.body} {links}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end">
          <CookieCtaButton onClick={onManage}>{t.manage}</CookieCtaButton>
          <CookieCtaButton onClick={onReject}>{t.reject}</CookieCtaButton>
          <CookieCtaButton onClick={onAccept}>{t.acceptAll}</CookieCtaButton>
        </div>
      </div>
    </div>
  );
}

/**
 * `?cookies-preview=1` or `=2` on any page: the banner shown whatever was
 * chosen, with the analytics category, so its design can be judged on a
 * real page (off production there is no category, so no banner). Nothing is
 * saved; reload to see it again.
 */
function readPreview(): Variant | null {
  const value = new URLSearchParams(window.location.search).get(
    "cookies-preview",
  );
  return value === "1" || value === "2" ? (Number(value) as Variant) : null;
}

const PREVIEW_CATEGORIES: Categories = ["analytics"];

export function CookieConsent() {
  const isClient = useIsClient();
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const preferencesOpen = useSyncExternalStore(
    subscribeConsent,
    getPreferencesOpenSnapshot,
    getServerPreferencesOpenSnapshot,
  );
  const [previewPrefs, setPreviewPrefs] = useState(false);
  const [previewDone, setPreviewDone] = useState(false);

  const preview = isClient ? readPreview() : null;

  useOverlayScrollLock(preferencesOpen || (preview !== null && previewPrefs));

  if (!isClient) return null;

  if (preview !== null) {
    return (
      <>
        {!previewDone && !previewPrefs && (
          <CookieBanner
            variant={preview}
            onManage={() => setPreviewPrefs(true)}
            onReject={() => setPreviewDone(true)}
            onAccept={() => setPreviewDone(true)}
          />
        )}
        {previewPrefs && (
          <CookiePreferencesPanel
            consent={null}
            categories={PREVIEW_CATEGORIES}
            variant={preview}
            onClose={() => setPreviewPrefs(false)}
            onSave={() => {
              setPreviewPrefs(false);
              setPreviewDone(true);
            }}
          />
        )}
        {/* The switcher, top centre, out of the banner's way. */}
        <nav className="fixed top-2 left-1/2 z-96 flex -translate-x-1/2 border border-sky bg-cream">
          {([1, 2] as const).map((number) => (
            <a
              key={number}
              href={`?cookies-preview=${number}`}
              aria-current={number === preview ? "page" : undefined}
              className={cn(
                "text-button flex h-10 w-10 items-center justify-center border-sky not-last:border-r",
                number === preview ? "bg-sky" : "hover:bg-sky/30",
              )}
            >
              {number}
            </a>
          ))}
        </nav>
      </>
    );
  }

  // Nothing optional is installed, so there is nothing to consent to: only
  // strictly necessary cookies are set, and those need no banner.
  if (ENABLED_CONSENT_CATEGORIES.length === 0) return null;

  const showBanner = consent === null && !preferencesOpen;

  return (
    <>
      {showBanner && (
        <CookieBanner
          variant={LIVE_VARIANT}
          onManage={() => setPreferencesOpen(true)}
          onReject={rejectAllConsent}
          onAccept={acceptAllConsent}
        />
      )}

      {preferencesOpen && (
        <CookiePreferencesPanel
          consent={consent}
          categories={ENABLED_CONSENT_CATEGORIES}
          variant={LIVE_VARIANT}
          onClose={() => setPreferencesOpen(false)}
          onSave={saveConsent}
        />
      )}
    </>
  );
}

/** Footer control — reopens the preferences panel at any time. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  const t = useDictionary().cookies;

  // No optional category, no preferences to reopen — the footer still links
  // to the cookies page through legalNav.
  if (ENABLED_CONSENT_CATEGORIES.length === 0) return null;

  return (
    <button type="button" onClick={openCookiePreferences} className={className}>
      {t.footerButton}
    </button>
  );
}
