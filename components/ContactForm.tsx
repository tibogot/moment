"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { trackGenerateLead } from "@/lib/analytics";
import { sendContactRequest } from "@/app/actions/contact";
import { CellGrid } from "@/components/v2/CellGrid";
import TextReveal from "@/components/TextReveal";
import { REVEAL_BLOCK } from "@/lib/colors";
import {
  EMPTY_CONTACT_VALUES,
  HONEYPOT_FIELD,
  INITIAL_CONTACT_STATE,
  MESSAGE_MAX,
  OCCASIONS,
  type ContactField,
  type ContactFormState,
  type ContactValues,
} from "@/lib/contact";
import { useSiteDetails } from "@/components/SiteDetailsProvider";
import { useDictionary } from "@/components/LocaleProvider";
import { interpolate } from "@/lib/i18n/dictionaries";
import {
  COFFEE_OCCASION,
  EVENT_OCCASION,
  EVENT_TYPES,
  PARTNER_FREQUENCIES,
  PARTNER_PRODUCTS,
  PARTNER_REQUESTS,
  PRODUCTS_SEPARATOR,
  PRO_OCCASION,
  type ContactErrorCode,
} from "@/lib/contact";
import { cn } from "@/lib/utils";
import { routes } from "@/lib/routes";
import { LocaleLink as Link } from "@/components/LocaleLink";

/**
 * The aside takes three of the page's seven columns and the form takes four —
 * the same split the services index uses for its type and its image. It is what
 * puts the rule between them, and the rule down the middle of the form, on real
 * page column lines rather than near them.
 */
/*
 * On the page's 16 / 12 / 4 grid since 28 November 2026: the explanations
 * over cells 1–6 on a desktop (1–5 on a tablet), the ruled form over 7–16
 * (6–12). Stacked on a phone.
 */
const ASIDE_COLUMNS =
  "col-[2/span_4] md:col-[2/span_5] lg:col-[2/span_6] min-w-0";
const FORM_COLUMNS =
  "col-[2/span_4] md:col-[7/span_7] lg:col-[8/span_10] min-w-0";

/**
 * Every field is a cell in a ruled field: the wrapper paints sky and the cells
 * paint cream, so the 1px gaps between them *are* the rules. Same construction
 * as the search results grid — it means no cell ever doubles a neighbour's line.
 */
const CELL =
  "bg-cream px-(--v2-pad) py-[3.2svh] transition-colors duration-300 focus-within:bg-sky/20";

const LABEL = "text-label block";

const CONTROL =
  "text-body-small mt-3 block w-full bg-transparent text-black outline-none placeholder:text-black/60";

const ERROR = "text-body mt-2.5";

/**
 * A heading across the form (the partner form's four blocks, 30 November
 * 2026), so the visitor sees where they are and what is left. A sky band,
 * like the field's rules: the cells are drawn on sky, so a lighter tint
 * would show the full sky through anyway. Not numbered since 1 December
 * 2026: the steps above the form are (01–03), and two sequences read as one.
 */
function FormSection({ title }: { title: string }) {
  return (
    <div className="bg-sky px-(--v2-pad) py-[1.6svh] md:col-span-2">
      <h3 className="text-label">{title}</h3>
    </div>
  );
}

/** Paired by position with `contact.steps` in the dictionaries. */
const STEP_INDICES = ["01", "02", "03"] as const;

type TextFieldProps = {
  name: ContactField;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Sits beside the label, in body type — for "optional" and the like. */
  hint?: string;
  placeholder?: string;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  required?: boolean;
  /** Renders a textarea instead of an input. */
  rows?: number;
  maxLength?: number;
  className?: string;
};

function TextField({
  name,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  type = "text",
  autoComplete,
  required = false,
  rows,
  maxLength,
  className,
}: TextFieldProps) {
  const id = `contact-${name}`;
  const errorId = `${id}-error`;

  const shared = {
    id,
    name,
    value,
    required,
    placeholder,
    autoComplete,
    maxLength,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => onChange(event.target.value),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: CONTROL,
  };

  return (
    <div className={cn(CELL, className)}>
      <label htmlFor={id} className={LABEL}>
        {label}
        {hint && (
          <span className="text-caption ml-2 tracking-normal normal-case text-black/55">
            {hint}
          </span>
        )}
      </label>

      {rows ? (
        <textarea
          {...shared}
          rows={rows}
          className={cn(CONTROL, "resize-none")}
        />
      ) : (
        <input {...shared} type={type} />
      )}

      {error && (
        <p id={errorId} className={ERROR}>
          {error}
        </p>
      )}
    </div>
  );
}

type OccasionChipsProps = {
  /** The form field. `occasion` unless said otherwise. */
  name?: "occasion" | "products" | "frequency" | "eventType";
  /**
   * Checkboxes instead of radios: several answers, carried in `value` as one
   * string joined with PRODUCTS_SEPARATOR.
   */
  multiple?: boolean;
  label: string;
  options: readonly string[];
  /** Display text for each option value. */
  labels: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** The label for screen readers only — a section heading says it. */
  hideLabel?: boolean;
  /** Two chips a row on a phone (short options), instead of wrapping. */
  phoneColumns?: boolean;
  /**
   * One more chip after the options, not part of the value: the products'
   * "Autre", which opens a text field (30 November 2026).
   */
  extra?: { label: string; checked: boolean; onChange: (on: boolean) => void };
};

/**
 * The `occasion` field as a row of radio chips — the enquiry's occasions, or a
 * venue's kind of request on /collaborations. Same field name either way, so
 * the server action reads one value whichever form sent it.
 *
 * Radios rather than a select: the native dropdown is the one control we
 * cannot dress in the site's type. role=group rather than fieldset/legend — a
 * legend is laid out against the fieldset's border edge, so it ignored the
 * cell's padding and printed on top of the rule above it.
 */
function OccasionChips({
  name = "occasion",
  multiple = false,
  label,
  options,
  labels,
  value,
  onChange,
  error,
  hideLabel = false,
  phoneColumns = false,
  extra,
}: OccasionChipsProps) {
  const id = `contact-${name}`;
  const chosen = multiple ? value.split(PRODUCTS_SEPARATOR) : [value];
  const toggle = (option: string, on: boolean) =>
    onChange(
      // Rebuilt from `options` so the order is the list's, not the clicks'.
      options
        .filter((candidate) =>
          candidate === option ? on : chosen.includes(candidate),
        )
        .join(PRODUCTS_SEPARATOR),
    );

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className={cn(CELL, "md:col-span-2")}
    >
      <p id={`${id}-label`} className={hideLabel ? "sr-only" : LABEL}>
        {label}
      </p>

      <div
        className={cn(
          "flex flex-wrap gap-2",
          !hideLabel && "mt-4",
          phoneColumns && "max-md:grid max-md:grid-cols-2",
        )}
      >
        {options.map((option) => (
          <label
            key={option}
            className={cn(
              "text-label cursor-pointer border border-sky px-3 py-2.5 transition-colors duration-300",
              "hover:bg-sky/30 has-checked:bg-black has-checked:text-cream",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black",
            )}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option}
              checked={chosen.includes(option)}
              onChange={(event) =>
                multiple
                  ? toggle(option, event.target.checked)
                  : onChange(event.target.value)
              }
              aria-describedby={error ? `${id}-error` : undefined}
              className="sr-only"
            />
            {labels[option]}
          </label>
        ))}
        {extra && (
          <label
            className={cn(
              "text-label cursor-pointer border border-sky px-3 py-2.5 transition-colors duration-300",
              "hover:bg-sky/30 has-checked:bg-black has-checked:text-cream",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black",
            )}
          >
            <input
              type="checkbox"
              checked={extra.checked}
              onChange={(event) => extra.onChange(event.target.checked)}
              className="sr-only"
            />
            {extra.label}
          </label>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className={ERROR}>
          {error}
        </p>
      )}
    </div>
  );
}

type ContactFormProps = {
  /**
   * Starting contents of the boxes. Resolved on the server — a visitor arriving
   * from a menu page lands with the format and its price already written into
   * the message. Defaults to an empty form.
   */
  initialValues?: ContactValues;
  /**
   * Notice required for a delivery, quoted in the aside. Passed in rather than
   * read from a constant because the owners set it in the Shopify admin — a
   * page still promising two days while the kitchen wants four is a promise
   * made to a customer that nobody in the kitchen agreed to.
   */
  leadTimeDays: number;
  /**
   * `pro` is the professional account application: same pipeline, different
   * questions. It drops the occasion radios (the occasion is fixed), the date
   * and the headcount, and adds the VAT number and a delivery address.
   *
   * `partner` is the /collaborations request from a venue that wants to stock
   * Moment products: the occasion radios become the three kinds of request,
   * the venue's name and address are required, VAT is optional.
   *
   * `coffee` books the coffee counter on /coffee: the same questions
   * without the budget, plus the place and the service hours.
   *
   * `event` is the quote form on /events (27 November 2026): private or
   * professional, the date, the headcount and a budget per person — the
   * owners' questions — with the message optional.
   *
   * One component rather than four because the plumbing — controlled values,
   * the error map, the sent panel, the honeypot — is the whole of the work and
   * none of it differs.
   */
  variant?: "enquiry" | "pro" | "partner" | "event" | "coffee";
  /**
   * No rule along the section's top (30 November 2026, the Contact page):
   * it reads on from the intro above instead of starting a new block.
   */
  joined?: boolean;
  /**
   * One column instead of two (30 November 2026, the Contact page): the
   * aside's sentence as the section's title across the width, its three
   * steps in a row numbered like the FAQ's (large sky numerals, a quarter
   * of the grid each), and the form under them, full width. The e-mail and
   * phone leave the aside: the page's details block under the form has
   * them.
   */
  stacked?: boolean;
};

/**
 * The quote request. Held in one client component rather than split per field:
 * the values are controlled so a rejected submission comes back with the copy
 * still in the boxes, and is only cleared once the mail has actually gone.
 */
export function ContactForm({
  initialValues = EMPTY_CONTACT_VALUES,
  variant = "enquiry",
  leadTimeDays,
  joined = false,
  stacked = false,
}: ContactFormProps) {
  const dict = useDictionary();
  const t = dict.contact;
  const pro = variant === "pro";
  const partner = variant === "partner";
  const p = dict.partner;
  const event = variant === "event";
  const coffee = variant === "coffee";
  /** The events quote and the coffee booking share their questions. */
  const booking = event || coffee;
  const e = coffee ? dict.coffeeForm : dict.eventForm;
  const bookingOccasion = coffee ? COFFEE_OCCASION : EVENT_OCCASION;
  // Each form explains its own three steps: a quote, a pro account, a
  // stockist request and an event are different processes.
  const steps = pro
    ? dict.proAccount.steps
    : partner
      ? p.steps
      : booking
        ? e.steps
        : t.steps;
  const [state, formAction, pending] = useActionState(
    sendContactRequest,
    INITIAL_CONTACT_STATE,
  );
  const [values, setValues] = useState<ContactValues>(
    pro
      ? { ...initialValues, occasion: PRO_OCCASION }
      : booking
        ? { ...initialValues, occasion: bookingOccasion }
        : initialValues,
  );

  /**
   * The confirmation the visitor has clicked past. Held as the state object
   * itself rather than a boolean so the panel reappears on the next send: a
   * fresh submission is a new object, which by definition is not this one.
   */
  const [dismissed, setDismissed] = useState<ContactFormState | null>(null);
  const sent = state.status === "success" && dismissed !== state;

  // One `generate_lead` per successful send — keyed on the state object, which
  // is new for each submission and unchanged by re-renders.
  useEffect(() => {
    if (state.status === "success") trackGenerateLead(variant);
  }, [state, variant]);

  // A refused send (1 December 2026): to the first field in error, focused,
  // in the middle of the screen — on a long form the visitor is at the
  // button, far under it, and would only see the summary beside it.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status !== "invalid") return;
    const first = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"]',
    );
    if (!first) return;
    first.scrollIntoView({ block: "center", behavior: "smooth" });
    first.focus({ preventScroll: true });
  }, [state]);

  // Back to the prefill, not to blank: someone sending a second request from a
  // menu page is still asking about that menu.
  const reopen = () => {
    setDismissed(state);
    setValues(
      booking ? { ...initialValues, occasion: bookingOccasion } : initialValues,
    );
  };

  /**
   * Validation crosses the server boundary as a code — see lib/contact.ts.
   * This is the only place that turns one back into a sentence.
   */
  const errorText = (code?: ContactErrorCode) =>
    code ? t.errors[code] : undefined;

  const update = (field: ContactField) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  /** The products' "Autre" chip: open while ticked, or while it has text. */
  const [otherProducts, setOtherProducts] = useState(
    Boolean(initialValues.productsOther),
  );
  /** A restock: the venue's address, VAT and rhythm are already on file. */
  const restock = partner && values.occasion === "Restock";

  // Either may still be empty — the block that renders them is guarded on
  // that, rather than printing a label with nothing after it.
  const { email, phone } = useSiteDetails().contact;

  return (
    <div className="v2">
      <section className="relative w-full bg-cream">
        <CellGrid
          lineClassName="bg-sky"
          subdivide={2}
          cells={false}
          readout={false}
          bands={false}
          topRule={!joined}
        />
        <div
          // Less room (1 December 2026): 16svh under the box read as a page
          // that had not finished loading, and a joined form's 8svh above
          // added to the section before it.
          // On a phone the spacing scale (2 December 2026): the label as far
          // under the rule as every section's, the section spacing under it.
          className={cn(
            "relative grid pt-(--space-section) pb-(--space-section) md:pb-[8svh]",
            joined ? "md:pt-[4svh]" : "md:pt-[8svh]",
          )}
          style={{ gridTemplateColumns: "var(--s-grid-columns)" }}
        >
          {/* Section label, with the rule that doubles as the top edge of the
          ruled field below it. */}
          <div className="col-[2/-2] min-w-0 px-(--v2-pad)">
            <h2 className="text-label">
              {pro
                ? dict.proAccount.intro
                : partner
                  ? p.intro
                  : booking
                    ? e.intro
                    : t.title}
            </h2>
            <div
              className="mt-4 h-(--grid-line) bg-sky"
              style={{
                marginInline: "calc(-1 * var(--v2-pad))",
                width: "calc(100% + 2 * var(--v2-pad))",
              }}
              aria-hidden
            />
          </div>

          {/* Aside — how it works, held against the top while the form scrolls
              past it, as in the kitchen section. */}
          <div className={stacked ? "col-[2/-2] min-w-0" : ASIDE_COLUMNS}>
            <div
              className={
                stacked
                  ? "pt-[6svh]"
                  : "px-(--v2-pad) pt-[5svh] pb-[6svh] md:sticky md:top-(--grid-band) md:pb-[5svh]"
              }
            >
              {/* text-left: TextReveal centres each split line unless an
                  ancestor opts out. */}
              <div
                className={cn("min-w-0 text-left", stacked && "px-(--v2-pad)")}
              >
                <TextReveal blockColor={REVEAL_BLOCK} stagger={0.12}>
                  <p
                    className={cn(
                      "max-w-full wrap-break-word",
                      stacked ? "text-title" : "text-heading",
                    )}
                  >
                    {pro
                      ? dict.proAccount.body
                      : partner
                        ? p.body
                        : booking
                          ? e.body
                          : t.intro}
                  </p>
                </TextReveal>
              </div>

              {stacked ? (
                /* As the FAQ's steps: a large sky numeral, the title and
                   the line under it, a quarter of the grid each. */
                <ol className="mt-[6svh] grid grid-cols-2 gap-y-[5svh] md:grid-cols-4">
                  {STEP_INDICES.map((index, position) => (
                    <li key={index} className="min-w-0 px-(--v2-pad)">
                      <span aria-hidden className="text-numeral block text-sky">
                        {index}
                      </span>
                      <p className="text-body mt-[2svh]">
                        {steps[position].title}
                      </p>
                      <p className="text-body mt-1 max-w-[30ch]">
                        {steps[position].body}
                      </p>
                    </li>
                  ))}
                  {/* The notice in the fourth column (30 November 2026),
                      level with the steps' titles: an invisible numeral
                      keeps the height of the others. The coffee counter's
                      and the events' own (1 December 2026): no fixed
                      notice, as the owners said. */}
                  {!partner && (
                    <li className="min-w-0 px-(--v2-pad)">
                      <span
                        aria-hidden
                        className="text-numeral invisible block"
                      >
                        00
                      </span>
                      <p className="text-body mt-[2svh] max-w-[30ch]">
                        {coffee
                          ? dict.coffeeForm.notice
                          : event
                            ? dict.eventForm.notice
                            : interpolate(t.notice, { days: leadTimeDays })}
                      </p>
                    </li>
                  )}
                </ol>
              ) : (
                <ol className="mt-[4svh]">
                  {STEP_INDICES.map((index, position) => (
                    <li
                      key={index}
                      className="flex gap-5 border-t border-sky py-[2.6svh] last:border-b md:py-[3svh]"
                    >
                      {/* Not numbered beside the partner form, whose own blocks
                        are: two 01–03 sequences side by side read as one. */}
                      {!partner && (
                        <span className="text-caption shrink-0 tabular-nums">
                          {index}
                        </span>
                      )}
                      <div className="min-w-0">
                        {/* Same size as the form's field labels across the rule —
                          the two columns read as one row of headings. */}
                        <p className="text-label">{steps[position].title}</p>
                        <p className="text-body mt-2">{steps[position].body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              {/* The delivery notice is about catering orders; a venue asking
                  to stock the products is not booking one, and an event has
                  no fixed notice any more (the owners, 27 November 2026). */}
              {!stacked && !partner && !booking && (
                <p className="text-body mt-[4svh] max-w-[36ch]">
                  {interpolate(t.notice, { days: leadTimeDays })}
                </p>
              )}

              {!stacked && (email || phone) && (
                <ul className="mt-[3svh] flex flex-col gap-2.5">
                  {email && (
                    <li>
                      <a
                        href={`mailto:${email}`}
                        className="text-label animated-underline"
                      >
                        {email}
                      </a>
                    </li>
                  )}
                  {phone && (
                    <li>
                      <a
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="text-label animated-underline"
                      >
                        {phone}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>

          {/* The rule on the left is the page's column line between 3 and 4.
              Both side rules are drawn here rather than left to GridSection:
              its outer column lines are painted behind the content grid, and
              the cells' cream fill covers them wherever the form reaches an
              edge — the right one on desktop, both of them once the form goes
              full width on mobile. */}
          <div
            className={cn(
              stacked ? "col-[2/-2] mt-[6svh] min-w-0" : FORM_COLUMNS,
              "border-x border-sky border-t",
              !stacked && "md:border-t-0",
            )}
          >
            {sent ? (
              // h-full so the panel closes the ruled box at the bottom of the
              // row. Left short, the rule down its left edge — which is the
              // page's column line — carried on past the panel's own bottom.
              // Kept a plain block: as a flex column it stretched the button to
              // the full width and squeezed the reveal's measured line boxes.
              <div className="border-b border-sky px-(--v2-pad) py-(--space-section) md:h-full md:py-[9svh]">
                <p className="text-label">{t.sentTitle}</p>

                <div
                  className="mt-4 mb-[4svh] h-(--grid-line) bg-sky"
                  aria-hidden
                />

                <div className="min-w-0 text-left">
                  <TextReveal blockColor={REVEAL_BLOCK} stagger={0.12}>
                    <p className="text-title max-w-full wrap-break-word">
                      {t.thankYou}
                    </p>
                  </TextReveal>
                </div>

                <p className="text-body mt-[4svh] max-w-[44ch]">{t.success}</p>

                <button
                  type="button"
                  onClick={reopen}
                  className="mt-[5svh] inline-block border border-sky bg-sky px-3 py-2.5 cta-slide"
                >
                  <span className="text-label inline-flex items-center">
                    {t.sendAnother}
                  </span>
                </button>
              </div>
            ) : (
              <form
                ref={formRef}
                action={formAction}
                aria-busy={pending}
                // Our own messages, not the browser's (1 December 2026): its
                // check scrolled the first empty field under the fixed bar
                // and showed a bubble in the browser's language. The server
                // validates; a refused send scrolls to the first field in
                // error, centred (above).
                noValidate
                className="grid gap-px border-b border-sky bg-sky md:grid-cols-2"
              >
                {/* Off-screen and out of the tab order — see HONEYPOT_FIELD. */}
                <input
                  type="text"
                  name={HONEYPOT_FIELD}
                  tabIndex={-1}
                  autoComplete="off"
                  className="sr-only"
                  aria-hidden
                />

                {!partner && (
                  <>
                    <TextField
                      name="name"
                      label={t.name}
                      value={values.name}
                      onChange={update("name")}
                      error={errorText(state.errors.name)}
                      placeholder={t.namePlaceholder}
                      autoComplete="name"
                      required
                    />

                    <TextField
                      name="email"
                      label={t.email}
                      type="email"
                      value={values.email}
                      onChange={update("email")}
                      error={errorText(state.errors.email)}
                      placeholder={t.emailPlaceholder}
                      autoComplete="email"
                      required
                    />

                    <TextField
                      name="phone"
                      label={t.phone}
                      hint={t.optional}
                      type="tel"
                      value={values.phone}
                      onChange={update("phone")}
                      error={errorText(state.errors.phone)}
                      placeholder={t.phonePlaceholder}
                      autoComplete="tel"
                    />

                    <TextField
                      name="company"
                      label={partner ? p.company : t.company}
                      // Required for a venue and for a professional account (the
                      // server asks for it); optional only on a plain enquiry.
                      hint={partner || pro ? undefined : t.optional}
                      value={values.company}
                      onChange={update("company")}
                      error={errorText(state.errors.company)}
                      placeholder={
                        partner ? p.companyPlaceholder : t.companyPlaceholder
                      }
                      autoComplete="organization"
                      required={partner || pro}
                    />
                  </>
                )}

                {/* A professional application answers different questions: its occasion
                    is fixed, and a company account is not booked for a date or a
                    headcount the way a one-off event is. */}
                {pro ? (
                  <input type="hidden" name="occasion" value={PRO_OCCASION} />
                ) : partner ? (
                  <>
                    {/* Four blocks (30 November 2026): what kind of request
                        first — it decides the rest — then the venue, what it
                        needs, and only last who to reply to. A restock comes
                        from a venue already supplied: its address, VAT and
                        rhythm are on file, so they are not asked (lib/contact
                        does not require them either). */}
                    <FormSection title={p.sections.request} />
                    <OccasionChips
                      label={p.request}
                      options={PARTNER_REQUESTS}
                      labels={p.requests}
                      value={values.occasion}
                      onChange={update("occasion")}
                      error={errorText(state.errors.occasion)}
                      hideLabel
                    />

                    <FormSection title={p.sections.venue} />
                    <TextField
                      name="company"
                      label={p.company}
                      value={values.company}
                      onChange={update("company")}
                      error={errorText(state.errors.company)}
                      placeholder={p.companyPlaceholder}
                      autoComplete="organization"
                      required
                      className="md:col-span-2"
                    />
                    {!restock && (
                      <>
                        <TextField
                          name="address"
                          label={p.address}
                          value={values.address}
                          onChange={update("address")}
                          error={errorText(state.errors.address)}
                          placeholder={p.addressPlaceholder}
                          autoComplete="street-address"
                          required
                        />

                        <TextField
                          name="vat"
                          label={dict.proAccount.vat}
                          hint={t.optional}
                          value={values.vat}
                          onChange={update("vat")}
                          error={errorText(state.errors.vat)}
                          placeholder={dict.proAccount.vatPlaceholder}
                        />
                      </>
                    )}

                    <FormSection title={p.sections.needs} />
                    {/* The owners' three questions (27 November 2026): what,
                        how often, how much. "Autre" is a chip that opens its
                        text field. */}
                    <OccasionChips
                      name="products"
                      multiple
                      label={p.products}
                      options={PARTNER_PRODUCTS}
                      labels={p.productOptions}
                      value={values.products}
                      onChange={update("products")}
                      error={errorText(state.errors.products)}
                      extra={{
                        label: p.productsOtherChip,
                        checked: otherProducts,
                        onChange: (on) => {
                          setOtherProducts(on);
                          if (!on) update("productsOther")("");
                        },
                      }}
                    />

                    {otherProducts && (
                      <TextField
                        name="productsOther"
                        label={p.productsOtherDetail}
                        value={values.productsOther}
                        onChange={update("productsOther")}
                        error={errorText(state.errors.productsOther)}
                        placeholder={p.productsOtherPlaceholder}
                        className="md:col-span-2"
                      />
                    )}

                    {!restock && (
                      <OccasionChips
                        name="frequency"
                        label={p.frequency}
                        options={PARTNER_FREQUENCIES}
                        labels={p.frequencies}
                        value={values.frequency}
                        onChange={update("frequency")}
                        error={errorText(state.errors.frequency)}
                        phoneColumns
                      />
                    )}

                    <TextField
                      name="quantities"
                      label={p.quantities}
                      hint={t.optional}
                      value={values.quantities}
                      onChange={update("quantities")}
                      error={errorText(state.errors.quantities)}
                      placeholder={p.quantitiesPlaceholder}
                      className="md:col-span-2"
                    />

                    <FormSection title={p.sections.contact} />
                    <TextField
                      name="name"
                      label={t.name}
                      value={values.name}
                      onChange={update("name")}
                      error={errorText(state.errors.name)}
                      placeholder={t.namePlaceholder}
                      autoComplete="name"
                      required
                    />

                    <TextField
                      name="email"
                      label={t.email}
                      type="email"
                      value={values.email}
                      onChange={update("email")}
                      error={errorText(state.errors.email)}
                      placeholder={t.emailPlaceholder}
                      autoComplete="email"
                      required
                    />

                    <TextField
                      name="phone"
                      label={t.phone}
                      hint={t.optional}
                      type="tel"
                      value={values.phone}
                      onChange={update("phone")}
                      error={errorText(state.errors.phone)}
                      placeholder={t.phonePlaceholder}
                      autoComplete="tel"
                      className="md:col-span-2"
                    />
                  </>
                ) : booking ? (
                  <>
                    <input
                      type="hidden"
                      name="occasion"
                      value={bookingOccasion}
                    />

                    <OccasionChips
                      name="eventType"
                      label={e.type}
                      options={EVENT_TYPES}
                      labels={e.types}
                      value={values.eventType}
                      onChange={update("eventType")}
                      error={errorText(state.errors.eventType)}
                    />

                    {/* Free text: at quote stage the day is often still
                        approximate, as on the contact form. */}
                    <TextField
                      name="date"
                      label={e.date}
                      value={values.date}
                      onChange={update("date")}
                      error={errorText(state.errors.date)}
                      placeholder={t.datePlaceholder}
                      required
                    />

                    <TextField
                      name="guests"
                      label={e.guests}
                      value={values.guests}
                      onChange={update("guests")}
                      error={errorText(state.errors.guests)}
                      placeholder={t.guestsPlaceholder}
                      required
                    />

                    {/* Free text rather than ranges: a budget often comes with
                        a condition ("drinks included"). */}
                    {event && (
                      <TextField
                        name="budget"
                        label={dict.eventForm.budget}
                        hint={t.optional}
                        value={values.budget}
                        onChange={update("budget")}
                        error={errorText(state.errors.budget)}
                        placeholder={dict.eventForm.budgetPlaceholder}
                        className="md:col-span-2"
                      />
                    )}

                    {/* The counter travels: where, and for how long. */}
                    {coffee && (
                      <>
                        <TextField
                          name="address"
                          label={dict.coffeeForm.place}
                          value={values.address}
                          onChange={update("address")}
                          error={errorText(state.errors.address)}
                          placeholder={dict.coffeeForm.placePlaceholder}
                          autoComplete="street-address"
                          required
                        />

                        <TextField
                          name="serviceHours"
                          label={dict.coffeeForm.hours}
                          hint={t.optional}
                          value={values.serviceHours}
                          onChange={update("serviceHours")}
                          error={errorText(state.errors.serviceHours)}
                          placeholder={dict.coffeeForm.hoursPlaceholder}
                        />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <OccasionChips
                      label={t.occasion}
                      options={OCCASIONS}
                      labels={t.occasions}
                      value={values.occasion}
                      onChange={update("occasion")}
                      error={errorText(state.errors.occasion)}
                    />

                    {/* Free text, not a date input: at quote stage the day is
                      usually still approximate, and "a week in March" is a more
                      useful answer than a picker will accept. */}
                    <TextField
                      name="date"
                      label={t.date}
                      hint={t.dateHint}
                      value={values.date}
                      onChange={update("date")}
                      error={errorText(state.errors.date)}
                      placeholder={t.datePlaceholder}
                    />

                    <TextField
                      name="guests"
                      label={t.guests}
                      hint={t.optional}
                      value={values.guests}
                      onChange={update("guests")}
                      error={errorText(state.errors.guests)}
                      placeholder={t.guestsPlaceholder}
                    />
                  </>
                )}

                {pro && (
                  <TextField
                    name="vat"
                    label={dict.proAccount.vat}
                    value={values.vat}
                    onChange={update("vat")}
                    error={errorText(state.errors.vat)}
                    placeholder={dict.proAccount.vatPlaceholder}
                    required
                    // The whole row, like the address under it: alone in
                    // half of one, it left the other half as an empty sky
                    // cell (30 November 2026).
                    className="md:col-span-2"
                  />
                )}

                {pro && (
                  <TextField
                    name="address"
                    label={dict.proAccount.address}
                    value={values.address}
                    onChange={update("address")}
                    error={errorText(state.errors.address)}
                    placeholder={dict.proAccount.addressPlaceholder}
                    className="md:col-span-2"
                  />
                )}

                <TextField
                  name="message"
                  label={
                    pro
                      ? dict.proAccount.message
                      : partner
                        ? p.message
                        : booking
                          ? e.message
                          : t.message
                  }
                  hint={partner || booking ? t.optional : undefined}
                  value={values.message}
                  onChange={update("message")}
                  error={errorText(state.errors.message)}
                  placeholder={
                    partner
                      ? p.messagePlaceholder
                      : booking
                        ? e.messagePlaceholder
                        : t.messagePlaceholder
                  }
                  rows={partner || booking ? 4 : 6}
                  maxLength={MESSAGE_MAX}
                  required={!partner && !booking}
                  className="md:col-span-2"
                />

                <div
                  className={cn(
                    CELL,
                    "flex flex-col gap-6 md:col-span-2 md:flex-row md:items-center md:justify-between",
                  )}
                >
                  <div className="max-w-[38ch]">
                    <p aria-live="polite" className="text-body">
                      {state.status === "invalid"
                        ? t.invalidSummary
                        : state.status === "error"
                          ? t.failed
                          : t.replyNote}
                    </p>
                    {/* What is done with the name, e-mail and phone (GDPR):
                        the policy, linked where they are given (1 December
                        2026). */}
                    <Link
                      href={routes.privacy}
                      className="text-body-small animated-underline mt-2 inline-block text-black/70"
                    >
                      {t.privacyLink}
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={pending}
                    className="shrink-0 self-start border border-sky bg-sky px-3 py-2.5 cta-slide disabled:opacity-40 md:self-auto"
                  >
                    <span className="text-label inline-flex items-center">
                      {pending
                        ? t.sending
                        : pro
                          ? dict.proAccount.submit
                          : partner
                            ? p.submit
                            : booking
                              ? e.submit
                              : t.submit}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
