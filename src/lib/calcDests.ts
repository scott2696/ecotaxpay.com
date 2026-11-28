import type { T } from "@/i18n/translate";
import { localizeRegion } from "@/i18n/places";
import type { CalcDest } from "@/components/tools/MultiCalculator";
import { DESTINATIONS, placeName } from "./destinations";

/** Every destination, localised, for the calculator tools (sorted by name in the reader's language). */
export function calcDests(t: T, locale: string): CalcDest[] {
  return DESTINATIONS.map((d) => {
    const r = localizeRegion(d.region, locale);
    return {
      slug: d.slug, name: placeName(r), flag: d.country.flag, regionId: r.id, currency: r.currency, taxName: r.taxName,
      types: r.accommodationTypes.map((a) => ({ id: a.id, label: t.raw(`a:${a.label}`), percent: a.basis === "percent" })),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, locale));
}
