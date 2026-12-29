// Phones' JavaScript has no Intl.PluralRules, which the shared translations use ("1 night" / "2 nights").
// These are the standard rules for the app's six languages (whole numbers only, which is all we count).
type Category = "zero" | "one" | "two" | "few" | "many" | "other";

export function pluralCategory(locale: string, n: number): Category {
  const lang = locale.split("-")[0];
  if (lang === "fr") return n === 0 || n === 1 ? "one" : n % 1_000_000 === 0 ? "many" : "other";
  if (lang === "mt") {
    if (n === 1) return "one";
    if (n === 2) return "two";
    const h = n % 100;
    if (n === 0 || (h >= 3 && h <= 10)) return "few";
    return h >= 11 && h <= 19 ? "many" : "other";
  }
  if (lang === "es" || lang === "it") return n === 1 ? "one" : n !== 0 && n % 1_000_000 === 0 ? "many" : "other";
  return n === 1 ? "one" : "other";
}

if (typeof Intl.PluralRules !== "function") {
  class Rules {
    constructor(private locale: string | string[] = "en") {}
    select(n: number) {
      return pluralCategory(Array.isArray(this.locale) ? this.locale[0] : this.locale, n);
    }
  }
  (Intl as unknown as { PluralRules: unknown }).PluralRules = Rules;
}
