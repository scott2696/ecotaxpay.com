import { localCountryName } from "@/i18n/places";
import { COUNTRIES } from "./taxRules";

export type CountryOption = { code: string; name: string };

/**
 * The countries we cover, named and sorted in the reader's language. Call it on the server: browsers
 * don't know every language (Chrome has no Maltese), so the page and the browser would disagree.
 */
export function countryOptions(locale: string): CountryOption[] {
  return COUNTRIES.map((c) => ({ code: c.code, name: `${c.flag} ${localCountryName(c.code, c.name, locale)}`, sort: localCountryName(c.code, c.name, locale) }))
    .sort((a, b) => a.sort.localeCompare(b.sort, locale))
    .map(({ code, name }) => ({ code, name }));
}
