import { router } from "expo-router";
import { useState } from "react";
import { useI18n } from "~/i18n";
import { daysIn } from "~/lib/dates";
import { openFile } from "~/lib/files";
import { usePlace } from "~/lib/place";
import { useApi } from "~/lib/query";
import type { Dashboard } from "~/lib/types";
import { MonthRange, type Range } from "~/parts/MonthRange";
import { PlaceSwitch } from "~/parts/PlaceSwitch";
import { Btn, Card, Muted, Note, Screen, Txt, useErrorText, useTitle, useToast } from "~/ui";

/** Files for the accountant and the tax return, the same as the website's. */
export default function Exports() {
  const { t, m, day, locale } = useI18n();
  useTitle(m("m.exports"));
  const place = usePlace();
  const toast = useToast();
  const errorText = useErrorText();
  const [range, setRange] = useState<Range>({ from: "", to: "" });
  const [busy, setBusy] = useState("");
  const { data } = useApi<Dashboard>(["dashboard", "", locale], "/api/mobile/v1/dashboard?property=");
  const get = async (key: string, path: string, name: string) => {
    setBusy(key);
    try { await openFile(path, name, "text/csv", "share"); } catch (e) { toast(errorText(e), "bad"); }
    setBusy("");
  };
  const csv = () => {
    const q = new URLSearchParams();
    if (range.from) q.set("from", `${range.from}-01`);
    if (range.to) q.set("to", `${range.to}-${daysIn(range.to)}`);
    if (place.id) q.set("apartment", place.id);
    return get("csv", `/api/host/export?${q}`, `tourist-tax-${range.from || "all"}${range.to ? `_${range.to}` : ""}.csv`);
  };
  const malta = data?.malta;
  return (
    <Screen>
      <Card style={{ gap: 13 }}>
        <Txt weight="semi" accessibilityRole="header">{t("dash.export")}</Txt>
        <PlaceSwitch />
        <MonthRange value={range} onChange={setRange} />
        <Btn full icon="download" testID="csv" label={t("dash.export")} busy={busy === "csv"} onPress={csv} />
      </Card>
      {malta && (
        <Card style={{ gap: 11 }}>
          <Txt weight="semi" accessibilityRole="header">🇲🇹 {t("dash.maltaExport")}</Txt>
          <Muted>{t("dash.maltaExportHint")}</Muted>
          {malta.missing.length > 0 && <Note tone="warn" onPress={() => router.push(`/property/${malta.missing[0].id}`)}>{t("dash.maltaNoLicence", { names: malta.missing.map((p) => p.name).join(", ") })}</Note>}
          {malta.periods.map((q) => <Btn key={q} full kind="secondary" icon="download" testID={`malta-${q}`} label={q.includes("Q") ? q.replace("-", " ") : day(`${q}-01`, { month: "long", year: "numeric" })} busy={busy === q} onPress={() => get(q, `/api/host/export/malta?period=${q}`, `malta-eco-${q}.csv`)} />)}
        </Card>
      )}
    </Screen>
  );
}
