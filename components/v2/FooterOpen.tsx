"use client";

import { ExternalArrow } from "@/components/v2/ExternalArrow";
import { useActionState } from "react";
import Image from "next/image";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { Brand } from "@/components/Brand";
import { CookiePreferencesButton } from "@/components/CookieConsent";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { useDictionary, useLocale } from "@/components/LocaleProvider";
import { useAboutNav } from "@/components/AboutNavProvider";
import { useSiteDetails } from "@/components/SiteDetailsProvider";
import { CellGrid } from "@/components/v2/CellGrid";
import { PaymentMethodsRow } from "@/components/PaymentMethods";
import { ENABLED_CONSENT_CATEGORIES } from "@/lib/consent/categories";
import { HONEYPOT_FIELD } from "@/lib/contact";
import { legalNav, routes } from "@/lib/routes";
import { formatOpeningHours } from "@/lib/site";
import { cn } from "@/lib/utils";

export type FooterTone = "sky" | "cream";

type FooterOpenProps = {
  /**
   * "Une question, un projet ou une occasion particulière ?" — the owners'
   * words. Defaults to the footer's copy of it (`footer.question`).
   */
  headline?: string;
  /** The newsletter's words; defaults to the home's (the owners kept them). */
  newsletter?: {
    formLabel: string;
    body: string;
    placeholder: string;
    submit: string;
    success: string;
    error: string;
  };
  tone?: FooterTone;
};

/**
 * A footer without the drawn cells (30 November 2026, a trial on /v2/footer):
 * the same contents as FooterCells, on the 16 / 12 / 4 cells — every text a
 * cell's padding in from a line — with only the frame drawn, as on the hero:
 * the two margin lines and the top and bottom bands.
 *
 *   1  two ways to stay in touch, side by side: the owners' question and
 *      "Nous contacter" (cells 1–7), the newsletter (cells 9–16) — on every
 *      page, not only the home's
 *   2  the four columns across the width, four cells each; the atelier's
 *      opening hours under its address (from the Studio)
 *   3  the logotype, small (three cells; four on a tablet, two on a phone)
 *   4  ©, the legal pages, the credit and the payments, in the bottom band
 *      (taller on a phone, where they wrap)
 *
 * Two tones to compare: sky (cream lines) and cream (sky lines).
 */
const TONES: Record<
  FooterTone,
  {
    root: string;
    muted: string;
    lines: string;
    button: string;
    field: string;
    submit: string;
  }
> = {
  sky: {
    root: "bg-sky text-black",
    muted: "text-black/60",
    lines: "bg-cream",
    button: "cta-slide cta-slide-sky text-black",
    // The field outlined in cream, the button the footer's own (« Nous
    // contacter »): cream, sliding (2 December 2026, the designer: the black
    // button was the only black one on the site). The cream tone's mirror.
    field: "border-cream bg-transparent",
    submit: "cta-slide cta-slide-sky text-black",
  },
  cream: {
    root: "bg-cream text-black",
    muted: "text-black/55",
    lines: "bg-sky",
    button: "cta-slide text-black",
    field: "border-sky bg-cream",
    submit: "bg-sky text-black hover:bg-black hover:text-cream",
  },
};

export function FooterOpen({
  headline: headlineProp,
  newsletter: newsletterProp,
  tone = "sky",
}: FooterOpenProps) {
  const dict = useDictionary();
  const headline = headlineProp ?? dict.footer.question;
  const newsletter = newsletterProp ?? dict.home.newsletter;
  const locale = useLocale();
  const aboutNav = useAboutNav();
  const details = useSiteDetails();
  const { contact, social } = details;
  const hours = formatOpeningHours(details);
  const everyDay = details.hours.days.length === 7;
  const t = TONES[tone];
  const [state, formAction, isPending] = useActionState(
    subscribeToNewsletter,
    "idle",
  );
  const socialLinks = [
    { label: "Instagram", href: social.instagram },
    { label: "Facebook", href: social.facebook },
  ].filter((link) => Boolean(link.href));

  const label = `text-button ${t.muted}`;
  const item =
    "text-body-small transition-opacity duration-300 hover:opacity-60";
  const fine = `text-fine transition-opacity duration-300 hover:opacity-60`;

  return (
    <footer
      className={cn(
        "relative w-full [--foot:9.5rem] md:[--foot:var(--grid-band)]",
        t.root,
      )}
    >
      {/* The frame only: the margin lines and the two bands. */}
      <CellGrid
        lineClassName={t.lines}
        cells={false}
        readout={false}
        bottomBand="var(--foot)"
      />
      <div
        className="relative grid"
        style={{
          gridTemplateColumns: "var(--s-grid-columns)",
          paddingTop: "calc(var(--grid-band) + 8svh)",
        }}
      >
        {/* 1a. The question and the way to ask it. */}
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_6] lg:col-[2/span_7]">
          <p className="text-heading max-w-[20ch] text-balance">{headline}</p>
          <Link href={routes.contact} className="group mt-[3svh] inline-flex">
            <span
              className={cn(
                "border px-3 py-2.5 transition-colors duration-500",
                t.button,
              )}
            >
              <span className="text-button inline-flex items-center gap-2">
                {dict.aboutNav.contact}
                <span
                  className="transition-transform duration-500 group-hover:translate-x-1.5"
                  aria-hidden
                >
                  &rarr;
                </span>
              </span>
            </span>
          </Link>
        </div>

        {/* 1b. The newsletter, on every page. */}
        <div className="col-[2/span_4] mt-[6svh] min-w-0 px-(--v2-pad) md:col-[8/span_6] md:mt-0 lg:col-[10/span_8]">
          <p className={label}>{newsletter.formLabel}</p>
          <p className="text-body-small mt-3 max-w-[46ch]">{newsletter.body}</p>
          {state === "success" ? (
            <p role="status" className="text-body-small mt-4">
              {newsletter.success}
            </p>
          ) : (
            <form
              action={formAction}
              className={cn("mt-4 flex w-full items-stretch border", t.field)}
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
              <label className="sr-only" htmlFor="footer-newsletter-email">
                {newsletter.placeholder}
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder={newsletter.placeholder}
                className="text-body-small min-w-0 flex-1 bg-transparent px-3 py-3 text-black outline-none placeholder:text-black/40"
              />
              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  "text-button shrink-0 px-4 py-3 transition-colors duration-500 disabled:cursor-wait disabled:opacity-60",
                  t.submit,
                )}
              >
                {newsletter.submit}
              </button>
            </form>
          )}
          {state === "error" && (
            <p className="text-body-small mt-3">{newsletter.error}</p>
          )}
        </div>

        {/* 2. The four columns across the width. */}
        <div className="col-[2/span_4] mt-(--space-section) grid min-w-0 grid-cols-2 gap-y-(--space-block) md:col-[2/span_12] md:mt-[10svh] md:grid-cols-4 md:gap-y-[5svh] lg:col-[2/span_16]">
          <nav className="flex min-w-0 flex-col gap-2 px-(--v2-pad)">
            <p className={label}>{dict.footer.explore}</p>
            {(
              ["shop", "collaborations", "events", "coffee", "findUs"] as const
            ).map((key) => (
              <Link key={key} href={routes[key]} className={item}>
                {dict.nav[key]}
              </Link>
            ))}
          </nav>

          <nav className="flex min-w-0 flex-col gap-2 px-(--v2-pad)">
            <p className={label}>{dict.footer.house}</p>
            {aboutNav.map(({ key, href }) => (
              <Link key={key} href={href} className={item}>
                {dict.aboutNav[key]}
              </Link>
            ))}
          </nav>

          <div className="flex min-w-0 flex-col gap-2 px-(--v2-pad)">
            <p className={label}>{dict.footer.atelier}</p>
            <p className="text-body-small">
              {contact.street}
              <br />
              {contact.postalCode} {contact.city}
            </p>
            {hours && (
              <p className="text-body-small">
                {/* The hours never split at their dash (2 December 2026, on an
                    iPhone: « 08:00 – » then « 17:00 »). */}
                {everyDay && `${dict.footer.everyDay}, `}
                <span className="whitespace-nowrap">{hours}</span>
              </p>
            )}
            <Link
              href={routes.findUs}
              className={`${item} underline underline-offset-2`}
            >
              {dict.aboutNav.findUs}
            </Link>
          </div>

          <div className="flex min-w-0 flex-col gap-2 px-(--v2-pad)">
            <p className={label}>{dict.footer.contact}</p>
            <a
              href={`tel:${contact.phone.replace(/\s+/g, "")}`}
              className={`${item} whitespace-nowrap`}
            >
              {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`} className={item}>
              {contact.email.split("@")[0]}@<wbr />
              <span className="whitespace-nowrap">
                {contact.email.split("@")[1]}
              </span>
            </a>
            {socialLinks.map(({ label: name, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${item} first-of-type:mt-2`}
              >
                {name}
                <ExternalArrow />
              </a>
            ))}
          </div>
        </div>

        {/* 3. The logotype, small. */}
        <div className="col-[2/span_2] mt-(--space-section) mb-[5svh] min-w-0 px-(--v2-pad) md:col-[2/span_4] md:mt-[10svh] lg:col-[2/span_3]">
          <Image
            src="/brand/Moment-Logotype.svg"
            alt="Moment"
            width={1437}
            height={220}
            className="h-auto w-full brightness-0"
          />
        </div>

        {/* 4. The small print, in the bottom band. */}
        <div className="col-[2/-2] flex h-(--foot) min-w-0 flex-col justify-center gap-3 px-(--v2-pad) md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-fine">
              © {new Date().getFullYear()} <Brand />
            </p>
            {legalNav.map(({ key, href }) => (
              <Link key={href} href={href} className={fine}>
                {dict.legalNav[key]}
              </Link>
            ))}
            {ENABLED_CONSENT_CATEGORIES.length > 0 && (
              <CookiePreferencesButton className={fine} />
            )}
            <a
              href="https://rondcarre.com"
              target="_blank"
              rel="noopener"
              className={fine}
            >
              {dict.footer.credit}
            </a>
          </div>
          <PaymentMethodsRow label={dict.cart.securePayment} />
        </div>
      </div>
    </footer>
  );
}
