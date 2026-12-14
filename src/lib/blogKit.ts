// Blog building blocks: post types and helpers that take every rate and worked example from taxRules.ts
// (verified against official sources), worked out with the same calculator as the app.
import { calculate, formatMoney } from "./calc";
import { COUNTRIES, type Region } from "./taxRules";
import { TRIAL_DAYS } from "./pricing";

export type BlogTable = { head: string[]; rows: string[][] };
export type BlogSection = { h2: string; paras?: string[]; list?: string[]; table?: BlogTable; after?: string[] };
export type BlogPost = {
  slug: string;
  /** <title>, ≤ 62 characters with the brand. */
  title: string;
  desc: string;
  h1: string;
  lead: string;
  /** Short label on the blog index ("Greece", "Guide"…). */
  topic: string;
  published: string;
  updated: string;
  /** Regions the post is about: their official sources are listed, and their rates pages linked. */
  regions: string[];
  sections: BlogSection[];
  faq: { q: string; a: string }[];
  cta: { title: string; body: string };
  /** Cover image (Higgsfield, public/media/blog/<slug>.jpg) description. */
  imageAlt: string;
};

export const region = (id: string): Region => {
  for (const c of COUNTRIES) for (const r of c.regions) if (r.id === id) return r;
  throw new Error(`blog: unknown region ${id}`);
};
export const eur = (cents: number) => formatMoney(cents, "EUR", "en-GB");
/** An amount in the region's own currency (€, £, CZK…). */
export const money = (regionId: string, cents: number) => {
  const s = formatMoney(cents, region(regionId).currency, "en-GB");
  // Koruna amounts are written without decimals ("CZK 50"); euro and pound amounts keep them.
  return region(regionId).currency === "CZK" ? s.replace(/\.00$/, "") : s;
};
/**
 * The tax for one stay, worked out by the app's calculator (no service fee), in the region's currency.
 * `nightlyPrice` (in the currency's main unit, e.g. 150 for €150) is needed for percentage taxes.
 */
export const tax = (regionId: string, accommodationTypeId: string, checkIn: string, nights: number, adults: number, childAges: number[] = [], nightlyPrice?: number) =>
  money(regionId, calculate({ regionId, accommodationTypeId, checkIn, nights, adults, childAges, nightlyPriceCents: nightlyPrice ? Math.round(nightlyPrice * 100) : undefined }, () => 0).totalCents);
const accType = (regionId: string, accId: string) => {
  const a = region(regionId).accommodationTypes.find((x) => x.id === accId);
  if (!a) throw new Error(`blog: unknown accommodation ${regionId}/${accId}`);
  return a;
};
/** One season's per-night rate, e.g. rate("gr-all", "apartment", 0) → "€8.00". */
export const rate = (regionId: string, accId: string, season = 0) => money(regionId, accType(regionId, accId).seasons![season].rateCents!);
/** A percentage tax, e.g. pct("nl-amsterdam", "apartment", 0) → "12.5%". */
export const pct = (regionId: string, accId: string, season?: number) => {
  const a = accType(regionId, accId);
  return `${season === undefined ? a.percent : a.seasons![season].percent}%`;
};

export const peace = `Free for ${TRIAL_DAYS} days.`;

