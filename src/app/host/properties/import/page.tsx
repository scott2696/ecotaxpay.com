import PageHeader, { PageBody } from "@/components/PageHeader";
import { getI18n } from "@/i18n/server";
import { requireHost } from "@/lib/auth";
import { countryOptions } from "@/lib/countryOptions";
import { visitorCountry } from "@/lib/geo";
import { columnLabel, IMPORT_COLUMNS } from "@/lib/propertyImport";
import { listProperties } from "@/lib/store";
import { COUNTRIES, DEFAULT_REGION_ID, findRegion } from "@/lib/taxRules";
import ImportForm from "./ImportForm";

export const dynamic = "force-dynamic";

/** Add many properties at once from an Excel, CSV or Google Sheets list. */
export default async function ImportProperties() {
  const host = await requireHost();
  const { t, locale } = await getI18n();
  // Start from where the host's other properties are, or the country they are in.
  const mine = (await listProperties(host.id)).find((p) => findRegion(p.regionId));
  const country = await visitorCountry();
  const regionId = mine?.regionId ?? COUNTRIES.find((c) => c.code === country)?.regions[0].id ?? DEFAULT_REGION_ID;
  return (
    <PageBody narrow>
      <PageHeader back={{ href: "/host/properties", label: t("nav.apartments") }} title={t("imp.title")} description={t("imp.intro")} />
      <ImportForm countries={countryOptions(locale)} regionId={regionId} accommodationTypeId={mine?.accommodationTypeId} columns={IMPORT_COLUMNS.map((c) => columnLabel(c, t))} />
    </PageBody>
  );
}
