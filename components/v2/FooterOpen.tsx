"use client";

import Image from "next/image";
import { Brand } from "@/components/Brand";
import { CookiePreferencesButton } from "@/components/CookieConsent";
import { LocaleLink as Link } from "@/components/LocaleLink";
import { useDictionary } from "@/components/LocaleProvider";
import { useAboutNav } from "@/components/AboutNavProvider";
import { useSiteDetails } from "@/components/SiteDetailsProvider";
import { CellGrid } from "@/components/v2/CellGrid";
import { PaymentMethodsRow } from "@/components/PaymentMethods";
import { ENABLED_CONSENT_CATEGORIES } from "@/lib/consent/categories";
import { legalNav, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export type FooterTone = "sky" | "cream";

type FooterOpenProps = {
  /** "Une question, un projet ou une occasion particulière ?" — the owners' words. */
  headline: string;
  tone?: FooterTone;
};

/**
 * A footer without the drawn cells (30 November 2026, a trial on /v2/footer):
 * the same contents as FooterCells, on the 16 / 12 / 4 cells — every text a
 * cell's padding in from a line — with only the frame drawn, as on the hero:
 * the two margin lines and the top and bottom bands. The cells inside are
 * not drawn; space and type hold it together.
 *
 *   1  the owners' question large, and "Nous contacter" as the site's button
 *      (cells 1–7); the four columns beside it, two cells each (9–16)
 *   2  the logotype on six cells (four on a phone), on the left
 *   3  ©, the legal pages, the credit and the payments, in the bottom band
 *      (taller on a phone, where they wrap)
 *
 * Phone: the question, the four columns two by two, the logotype, the small
 * print — one under the other.
 *
 * Two tones to compare: sky (cream lines) and cream (sky lines). A black
 * one was tried and dropped the same day.
 */
const TONES: Record<
  FooterTone,
  { root: string; muted: string; lines: string; button: string; logo: string }
> = {
  sky: {
    root: "bg-sky text-black",
    muted: "text-black/60",
    lines: "bg-cream",
    button: "border-cream bg-cream text-black group-hover:bg-sky",
    logo: "brightness-0",
  },
  cream: {
    root: "bg-cream text-black",
    muted: "text-black/55",
    lines: "bg-sky",
    button: "border-sky bg-sky text-black group-hover:bg-cream",
    logo: "brightness-0",
  },
};

export function FooterOpen({ headline, tone = "sky" }: FooterOpenProps) {
  const dict = useDictionary();
  const aboutNav = useAboutNav();
  const { contact, social } = useSiteDetails();
  const t = TONES[tone];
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
          paddingTop: "calc(var(--grid-band) + 10svh)",
        }}
      >
        {/* 1. The question and the way to ask it. */}
        <div className="col-[2/span_4] min-w-0 px-(--v2-pad) md:col-[2/span_12] lg:col-[2/span_7]">
          <p className="text-headline text-balance">{headline}</p>
          <Link href={routes.contact} className="group mt-[4svh] inline-flex">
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

        {/* The four columns: two by two on a phone, four across from a
            tablet (beside the question on a desktop, under it on a
            tablet). */}
        <div className="col-[2/span_4] mt-[8svh] grid min-w-0 grid-cols-2 gap-y-[5svh] md:col-[2/span_12] md:grid-cols-4 lg:col-[10/span_8] lg:mt-0">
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
                {name} {"↗"}
              </a>
            ))}
          </div>
        </div>

        {/* 2. The logotype, six cells wide (the four on a phone). */}
        <div className="col-[2/span_4] mt-[12svh] mb-[6svh] min-w-0 px-(--v2-pad) md:col-[2/span_6]">
          <Image
            src="/brand/Moment-Logotype.svg"
            alt="Moment"
            width={1437}
            height={220}
            className={cn("h-auto w-full", t.logo)}
          />
        </div>

        {/* 3. The small print, in the bottom band. */}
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
