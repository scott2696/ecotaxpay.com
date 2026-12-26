// Malta eco contribution export: one row per Malta stay in a quarter, with the details the official
// Eco Contribution Portal asks for (check-in, check-out, adults aged 18+, MTA licence number).
// Rules (eco-contribution.com/how-it-works, MTA guidelines 2026): a stay belongs to the quarter of its
// check-in date; rate and cap are set by the check-in date; nil returns are still due.
import { seasonsInForce } from "./explain";
import type { PaymentRecord, Property } from "./store";
import { findRegion } from "./taxRules";

export const MALTA_REGION_ID = "mt-all";

/** "2026-Q3" → { from: "2026-07-01", to: "2026-09-30" }. */
export function quarterRange(q: string): { from: string; to: string } | null {
  const m = /^(\d{4})-Q([1-4])$/.exec(q);
  if (!m) return null;
  const y = m[1];
  const n = +m[2];
  const start = `${String((n - 1) * 3 + 1).padStart(2, "0")}-01`;
  const end = ["03-31", "06-30", "09-30", "12-31"][n - 1];
  return { from: `${y}-${start}`, to: `${y}-${end}` };
}

/** The current quarter and the ones before it, newest first: ["2026-Q4", "2026-Q3", …]. */
export function recentQuarters(today: string, count = 4): string[] {
  let y = +today.slice(0, 4);
  let q = Math.floor((+today.slice(5, 7) - 1) / 3) + 1;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(`${y}-Q${q}`);
    q--;
    if (q === 0) { q = 4; y--; }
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
        eco: p.quote.taxCents,
        collected: p.status === "paid" || p.status === "paid_offline",
        receipt: p.receiptNumber ?? "",
        bookingRef: p.bookingRef ?? "",
        guest: p.guestName,
      };
    });
}
