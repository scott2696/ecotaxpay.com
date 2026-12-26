// Malta eco contribution export: one row per Malta stay in a return period, with the details the official
// Eco Contribution Portal asks for (check-in, check-out, adults aged 18+, MTA licence number).
// Rules (MTA guidelines 2027, checked 26 Dec 2026): returns are quarterly up to Q4 2026 and monthly from
// January 2027; a stay belongs to the period it starts in; the check-in date sets the rate and cap; nil
// returns are still due.
import { seasonsInForce } from "./explain";
import type { PaymentRecord, Property } from "./store";
import { findRegion } from "./taxRules";

export const MALTA_REGION_ID = "mt-all";

/** First month with a monthly return. */
const MONTHLY_FROM = "2027-01";

/** "2026-Q3" → { from: "2026-07-01", to: "2026-09-30" }; "2027-02" → { from: "2027-02-01", to: "2027-02-28" }. */
export function periodRange(q: string): { from: string; to: string } | null {
  const month = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(q);
  if (month) return { from: `${q}-01`, to: new Date(Date.UTC(+month[1], +month[2], 0)).toISOString().slice(0, 10) };
  const m = /^(\d{4})-Q([1-4])$/.exec(q);
  if (!m) return null;
  const y = m[1];
  const n = +m[2];
  const start = `${String((n - 1) * 3 + 1).padStart(2, "0")}-01`;
  const end = ["03-31", "06-30", "09-30", "12-31"][n - 1];
  return { from: `${y}-${start}`, to: `${y}-${end}` };
}

/** The current return period and the ones before it, newest first: ["2027-02", "2027-01", "2026-Q4", …]. */
export function recentPeriods(today: string, count = 6): string[] {
  let y = +today.slice(0, 4);
  let m = +today.slice(5, 7);
  const out: string[] = [];
  while (out.length < count) {
    const month = `${y}-${String(m).padStart(2, "0")}`;
    const monthly = month >= MONTHLY_FROM;
    const quarter = Math.ceil(m / 3);
    out.push(monthly ? month : `${y}-Q${quarter}`);
    m = monthly ? m - 1 : (quarter - 1) * 3; // the last month of the period before
    if (m === 0) { m = 12; y--; }
  }
  return out;
}

const stayDate = (p: PaymentRecord) => p.quote.checkIn || p.createdAt.slice(0, 10);

/** Nightly rate (cents) in force at check-in for this property's accommodation type. */
function rateAtCheckIn(p: PaymentRecord, prop?: Pick<Property, "accommodationTypeId">): number {
  const region = findRegion(MALTA_REGION_ID)?.region;
  const acc = region?.accommodationTypes.find((a) => a.id === prop?.accommodationTypeId) ?? region?.accommodationTypes[0];
  return seasonsInForce(acc?.seasons ?? [], p.quote.checkIn)[0]?.rateCents ?? 0;
}

/** Person-nights the eco contribution was charged on (after the per-person cap). */
export function chargeableNights(p: PaymentRecord, rateCents: number): number {
  return (p.quote.lines ?? []).reduce((sum, l) => {
    const d = l.detail;
    if (d?.kind === "person") return sum + d.people * d.nights;
    if (d?.kind === "cap") return sum + d.people * (rateCents ? Math.round(d.cap / rateCents) : 0);
    return sum;
  }, 0);
}

export function maltaRows(payments: PaymentRecord[], properties: Property[], from: string, to: string) {
  const byId = new Map(properties.map((p) => [p.id, p]));
  return payments
    .filter((p) => p.quote.regionId === MALTA_REGION_ID && !p.quote.manual && p.status !== "refunded")
    .filter((p) => stayDate(p) >= from && stayDate(p) <= to)
    .sort((a, b) => stayDate(a).localeCompare(stayDate(b)))
    .map((p) => {
      const prop = (p.propertyId ? byId.get(p.propertyId) : undefined) ?? p.deletedProperty;
      const under18 = p.quote.childAges.filter((a) => a < 18).length;
      return {
        licence: prop?.licenceNumber ?? "",
        property: p.propertyName ?? "",
        checkIn: p.quote.checkIn,
        checkOut: p.quote.checkOut,
        nights: p.quote.nights,
        adults: p.quote.taxableGuests,
        under18,
        chargeableNights: chargeableNights(p, rateAtCheckIn(p, prop)),
        // The return also asks for these totals.
        personNights: (p.quote.adults + p.quote.childAges.length) * p.quote.nights,
        under18Nights: under18 * p.quote.nights,
        nightsOver10: (p.quote.adults + p.quote.childAges.length) * Math.max(0, p.quote.nights - 10),
        eco: p.quote.taxCents,
        collected: p.status === "paid" || p.status === "paid_offline",
        receipt: p.receiptNumber ?? "",
        bookingRef: p.bookingRef ?? "",
        guest: p.guestName,
      };
    });
}
