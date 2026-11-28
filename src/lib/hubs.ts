// Country hub pages (/destinations/italy …): every country with two or more destinations.
// They group the city pages into a topic cluster and target "<country> tourist tax" searches
// ("spain tourist tax" 900/mo UK, "Kurtaxe Italien" 350/mo DE — Ahrefs, Nov 2026).
import { COUNTRIES, type Country } from "./taxRules";
import { DESTINATIONS } from "./destinations";

const HUB_SLUG: Record<string, string> = { IT: "italy", ES: "spain", PT: "portugal", GR: "greece-country", HR: "croatia", AT: "austria" };
export type Hub = { slug: string; country: Country };
export const HUBS: Hub[] = COUNTRIES.filter((c) => c.regions.length >= 2 && HUB_SLUG[c.code]).map((country) => ({ slug: HUB_SLUG[country.code], country }));
export const hubBySlug = (slug: string) => HUBS.find((h) => h.slug === slug);
export const hubForCountry = (code: string) => HUBS.find((h) => h.country.code === code);
export const hubDestinations = (h: Hub) => DESTINATIONS.filter((d) => d.country.code === h.country.code);
