import { countryLabel, withHost } from "@/lib/mobile";
import { COUNTRIES } from "@/lib/taxRules";

// The official rates, for the property form and the rates screen. Sent rather than built into the app,
// so a corrected rate reaches every phone at once.
export async function GET() {
  return withHost(async ({ locale }) => ({
    countries: COUNTRIES.map((c) => ({ ...c, label: countryLabel(c.code, c.name, locale) })).sort((a, b) => a.label.localeCompare(b.label, locale)),
  }));
}
