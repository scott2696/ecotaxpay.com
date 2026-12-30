// The QR card a host leaves in the apartment: the guest scans it, enters the stay and gets a payment page.
// Not for Airbnb guests (Airbnb doesn't allow payment links or QR codes), so the page asks where they booked.
import { calculate, LIMITS, type Quote } from "./calc";
import { resolveProperty } from "./resolve";
import type { Property } from "./store";

const DAY = 86_400_000;
const shift = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** Dates that make sense for someone standing in the apartment: arrived already (or arriving tomorrow), not long gone. */
export const cardDates = (today: string) => ({ min: shift(today, -LIMITS.maxNights), max: shift(today, 1), leftSince: shift(today, -7) });

export type CardProblem = "form.checkoutAfter" | "acard.err.dates" | "q.invalid";

/** The number of nights, or what's wrong with the dates. */
export function cardNights(checkIn: string, checkOut: string, today: string): number | CardProblem {
  const real = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && shift(v, 0) === v;
  if (!real(checkIn) || !real(checkOut)) return "q.invalid";
  if (checkOut <= checkIn) return "form.checkoutAfter";
  const { min, max, leftSince } = cardDates(today);
  if (checkIn < min || checkIn > max || checkOut < leftSince) return "acard.err.dates";
  return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY);
}

/** Taxes based on the room price can't use the card: only the host knows the price. */
export function cardWorks(property: Property): boolean {
  const rules = resolveProperty(property);
  return !!rules && rules.acc.basis !== "percent";
}

export function cardQuote(property: Property, stay: { checkIn: string; nights: number; adults: number; childAges: number[] }): Quote | null {
  const rules = resolveProperty(property);
  return rules && calculate({ ...stay, regionId: rules.region.id, accommodationTypeId: rules.acc.id }, undefined, rules);
}
