"use client";

import { useMemo, useState } from "react";
import { monthCells } from "@/lib/calendar";
import { useDictionary, useLocale } from "@/components/LocaleProvider";
import { formatMonth, weekdayNames } from "@/lib/i18n/format";
import {
  dayState,
  parseISODate,
  toISODate,
  type DeliveryAvailability,
} from "@/lib/delivery/dates";
import { cn } from "@/lib/utils";
import { Diagonal } from "@/components/CalendarDiagonal";

type DeliveryDatePickerProps = {
  availability: DeliveryAvailability;
  /** The date already on the cart, if any. */
  value: string | null;
  onSelect: (iso: string) => void;
  disabled?: boolean;
};

/**
 * The dense month grid used inside the cart panel. The home page has its own
 * full-bleed calendar sized to the page columns — this one has to survive a
 * 440px drawer, so the cells are square and the weekday names are initials.
 * Both read the same `dayState`, so a day that is blue here is blue there.
 */
export function DeliveryDatePicker({
  availability,
  value,
  onSelect,
  disabled = false,
}: DeliveryDatePickerProps) {
  const locale = useLocale();
  const dict = useDictionary();
  const weekdays = useMemo(() => weekdayNames(locale), [locale]);
  const today = useMemo(
    () => parseISODate(availability.today) ?? new Date(),
    [availability.today],
  );

  // Open on the month of the date already chosen, so "Change" lands where the
  // customer left off rather than back at today.
  const [cursor, setCursor] = useState(() => {
    const selected = value ? parseISODate(value) : null;
    const anchor = selected ?? today;
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const cells = useMemo(() => monthCells(year, month), [year, month]);
  const label = formatMonth(locale, cursor);
  const atFirstMonth =
    year === today.getFullYear() && month === today.getMonth();

  const lastBookable = useMemo(
    () => parseISODate(availability.lastBookable) ?? today,
    [availability.lastBookable, today],
  );
  const atLastMonth =
    year === lastBookable.getFullYear() && month === lastBookable.getMonth();

  const shiftMonth = (delta: number) =>
    setCursor(new Date(year, month + delta, 1));

  return (
    <div className="@container min-w-0">
      <div className="flex items-center justify-between gap-2 px-4 py-4 @[28rem]:px-6">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={atFirstMonth}
          className="text-label shrink-0 transition-opacity hover:opacity-60 disabled:opacity-30"
        >
          {dict.home.calendar.prev}
        </button>
        {/* Announced when the month changes, so a screen reader user who
            presses "next" hears where they landed. */}
        <span
          aria-live="polite"
          className="text-label min-w-0 truncate text-center"
        >
          {label} <span className="font-archivo-light">{year}</span>
        </span>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={atLastMonth}
          className="text-label shrink-0 transition-opacity hover:opacity-60 disabled:opacity-30"
        >
          {dict.home.calendar.next}
        </button>
      </div>

      <div className="min-w-0 px-4 pb-4 @[28rem]:px-6 @[28rem]:pb-6">
        <div className="grid w-full grid-cols-7">
          {weekdays.map((weekday) => (
            <div
              key={weekday}
              className="text-label min-w-0 pb-2 text-center opacity-70"
            >
              {weekday.slice(0, 1)}
            </div>
          ))}
        </div>

        {/* Same border trick as the home page grid: the wrapper closes the top
            and right, every cell carries left and bottom. */}
        <div className="grid w-full min-w-0 grid-cols-7 border-t border-r border-sky">
          {cells.map((day, index) => {
            const cellClassName =
              "aspect-square min-w-0 border-b border-l border-sky flex items-center justify-center";

            if (day === null) {
              return <div key={`blank-${index}`} className={cellClassName} />;
            }

            const iso = toISODate(new Date(year, month, day));
            const state = dayState(iso, availability);
            const number = String(day).padStart(2, "0");

            // As the home's calendar (1 December 2026): closed or full, the
            // diagonal; too soon (inside the notice, or gone) or too far, the
            // number faded — "not yet", not "closed". The sky tint they had
            // read as a hovered day.
            if (state === "closed") {
              return (
                <div
                  key={day}
                  className={cn(cellClassName, "relative")}
                  title={dict.delivery.unavailable}
                  aria-hidden
                >
                  <Diagonal />
                </div>
              );
            }

            if (state === "past" || state === "beyond") {
              return (
                <div key={day} className={cellClassName} aria-hidden>
                  <span className="text-label normal-case text-black/25">
                    {number}
                  </span>
                </div>
              );
            }

            const isSelected = value === iso;

            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                aria-label={`${day} ${label} ${year}`}
                onClick={() => onSelect(iso)}
                className={cn(
                  cellClassName,
                  "transition-colors hover:bg-sky/30 disabled:opacity-40",
                  isSelected && "bg-black text-cream hover:bg-black",
                )}
              >
                <span className="text-label normal-case">{number}</span>
              </button>
            );
          })}
        </div>

        {/* The same three signs as the home's calendar. */}
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <li className="flex items-center gap-2">
            <span className="h-4 w-3 shrink-0 border border-sky" aria-hidden />
            <span className="text-badge">{dict.home.calendar.legendOpen}</span>
          </li>
          <li className="flex items-center gap-2">
            <span
              className="relative h-4 w-3 shrink-0 border border-sky"
              aria-hidden
            >
              <Diagonal />
            </span>
            <span className="text-badge">
              {dict.home.calendar.legendClosed}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span
              className="text-badge flex h-4 w-3 shrink-0 items-center justify-center border border-sky text-black/30"
              aria-hidden
            >
              1
            </span>
            <span className="text-badge">
              {dict.home.calendar.legendTooSoon}
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
