// The Eco Tax Pay Tourist Tax Index: what one standard holiday-rental stay costs in tourist tax in every
// destination we cover, computed with the same verified rate data and engine as the app and calculators.
// Original, citable data (CC BY 4.0) — the page is /tourist-tax-index, the CSV /tourist-tax-index.csv.
import { calculate } from "./calc";
import { DESTINATIONS, type Destination } from "./destinations";

/** The standard stay. Change it only with a new edition (the page text describes it). */
export const INDEX_STAY = {
  adults: 2,
  childAges: [8],
  nights: 7,
  checkIn2026: "2026-07-15",
  checkIn2027: "2027-07-15",
  /** Used only where the tax is a percentage of the room price. */
  nightlyPriceCents: 15000,
};
export const INDEX_EDITION = "2026";
export const INDEX_UPDATED = "2026-11-29";

/** Holiday-rental type to use in each destination: the first match, else the first type listed. */
const PREFERRED = ["apartment", "short-rental", "house", "other", "room"];

export type IndexRow = {
  dest: Destination;
  typeId: string;
  typeLabel: string;
  currency: string;
  cents2026: number;
  cents2027: number;
  /** Per adult per night in 2026 (cents), for a quick comparison column. */
  perAdultNight2026: number;
  percent: boolean;
};

function stay(regionId: string, typeId: string, checkIn: string) {
  return calculate({
    regionId,
    accommodationTypeId: typeId,
    checkIn,
    nights: INDEX_STAY.nights,
    adults: INDEX_STAY.adults,
    childAges: INDEX_STAY.childAges,
    nightlyPriceCents: INDEX_STAY.nightlyPriceCents,
  } as Parameters<typeof calculate>[0]).totalCents;
}

export function indexRows(): IndexRow[] {
  return DESTINATIONS.map((dest) => {
    const types = dest.region.accommodationTypes;
    const acc = PREFERRED.map((id) => types.find((a) => a.id === id)).find(Boolean) ?? types[0];
    const cents2026 = stay(dest.region.id, acc.id, INDEX_STAY.checkIn2026);
    const cents2027 = stay(dest.region.id, acc.id, INDEX_STAY.checkIn2027);
    const oneAdult = calculate({
      regionId: dest.region.id, accommodationTypeId: acc.id, checkIn: INDEX_STAY.checkIn2026, nights: 1, adults: 1, childAges: [],
      nightlyPriceCents: INDEX_STAY.nightlyPriceCents,
    } as Parameters<typeof calculate>[0]).totalCents;
    return { dest, typeId: acc.id, typeLabel: acc.label, currency: dest.region.currency, cents2026, cents2027, perAdultNight2026: oneAdult, percent: acc.basis === "percent" };
  }).sort((a, b) => (a.currency === "EUR" ? 0 : 1) - (b.currency === "EUR" ? 0 : 1) || b.cents2026 - a.cents2026);
}

/** Prefer a government / city-council source when the destination lists one. */
const OFFICIAL = /(\.gov\.|\.gov\/|gov\.hr|\.gv\.at|comune\.|ajuntament|gencat|atib\.es|praha\.eu|praha7\.cz|berlin\.de|amsterdam\.nl|hawaii\.gov|honolulu\.gov|mta\.com\.mt|lisboa\.pt|porto\.pt|aade\.gr|entrateonline|illessostenibles\.travel|caib\.es|atib\.es)/;
export const isOfficialSource = (url: string) => OFFICIAL.test(url);
export const bestSource = (sources: string[]) => sources.find((u) => OFFICIAL.test(u)) ?? sources[0] ?? "";

/** CSV for journalists and researchers. */
export function indexCsv(): string {
  const head = ["destination", "country", "tax_name", "accommodation_type", "currency", "stay_tax_2026", "stay_tax_2027", "per_adult_per_night_2026", "rates_checked_on", "source"];
  const rows = indexRows().map((r) => [
    r.dest.region.placeName ?? r.dest.region.name, r.dest.country.name, r.dest.region.taxName, r.typeLabel, r.currency,
    (r.cents2026 / 100).toFixed(2), (r.cents2027 / 100).toFixed(2), (r.perAdultNight2026 / 100).toFixed(2), r.dest.region.verifiedOn, bestSource(r.dest.region.sources ?? []),
  ]);
  return [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
}
