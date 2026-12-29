import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { openFile, pickFile } from "~/lib/files";
import { refreshAll, useApi } from "~/lib/query";
import type { PropertyList, Rates } from "~/lib/types";
import { Btn, buzz, Card, Input, LinkText, Loaded, Muted, Note, Pill, Screen, Select, Txt, useErrorText } from "~/ui";
import type { Tone } from "~/ui/theme";

type Item = { name: string; roomOf?: string; status: "new" | "exists" | "full" | "error"; licence?: string; address?: string; problem?: string; skipped: string[] };
type Plan = { ignored: string[]; forGuests: string[]; items: Item[] };
const TONE: Record<Item["status"], Tone> = { new: "good", exists: "neutral", full: "warn", error: "bad" };
const TYPES = ["text/csv", "text/comma-separated-values", "text/plain", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];

export default function ImportScreen() {
  const rates = useApi<Rates>(["rates"], "/api/mobile/v1/rates", { staleTime: 3_600_000 });
  const list = useApi<PropertyList>(["properties"], "/api/mobile/v1/properties");
  if (!rates.data) return <Screen><Loaded query={rates}>{() => null}</Loaded></Screen>;
  if (!list.data) return <Screen><Loaded query={list}>{() => null}</Loaded></Screen>;
  return <Import rates={rates.data} start={list.data.properties.find((p) => p.regionId !== "custom")} />;
}
function Import({ rates, start }: { rates: Rates; start?: { regionId: string; accommodationTypeId: string } }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const home = rates.countries.find((c) => c.regions.some((r) => r.id === start?.regionId)) ?? rates.countries.find((c) => c.code === "MT") ?? rates.countries[0];
  const [code, setCode] = useState(home.code);
  const [regionId, setRegionId] = useState(start?.regionId ?? "");
  const [accId, setAccId] = useState(start?.accommodationTypeId ?? "");
  const country = rates.countries.find((c) => c.code === code)!;
  const region = country.regions.find((r) => r.id === regionId) ?? country.regions[0];
  const acc = region.accommodationTypes.find((a) => a.id === accId) ?? region.accommodationTypes[0];
  const [file, setFile] = useState<{ name: string; part: Blob } | null>(null);
  const [text, setText] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(add: boolean) {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      if (file) form.append("file", file.part, file.name); else form.append("text", text);
      form.append("regionId", region.id);
      form.append("accommodationTypeId", acc.id);
      if (add) form.append("add", "1");
      const res = await api<Plan & { added?: number }>("/api/host/properties/import", { method: "POST", form });
      if (add) { setDone(res.added ?? 0); buzz("good"); void refreshAll(); } else setPlan(res);
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
    }
    setBusy(false);
  }
  const attempt = async (fn: () => Promise<unknown>) => { setError(""); try { await fn(); } catch (e) { setError(errorText(e)); } };
  if (done !== null) return <Screen footer={<Btn full label={t("common.close")} onPress={() => router.back()} />}><Note tone="good">{t("imp.done", { count: done })}</Note></Screen>;
  if (plan) {
    const n = plan.items.filter((i) => i.status === "new").length;
    const full = plan.items.filter((i) => i.status === "full").length;
    return (
      <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="add" label={n ? t("imp.add", { count: n }) : t("imp.nothing")} disabled={!n} busy={busy} onPress={() => run(true)} /><Btn full kind="quiet" label={t("imp.again")} disabled={busy} onPress={() => { setPlan(null); setFile(null); }} /></>}>
        <Txt size="h2" weight="semi" accessibilityRole="header">{t("imp.review")}</Txt>
        <Muted>{t("imp.reviewText")}</Muted>
        {full > 0 && <Note tone="warn">{t("imp.full", { count: full })}</Note>}
        {plan.forGuests.length > 0 && <Note tone="info">{t("imp.forGuests", { list: plan.forGuests.join(", ") })}</Note>}
        {plan.ignored.length > 0 && <Note>{t("imp.ignored", { list: plan.ignored.join(", ") })}</Note>}
        {plan.items.map((i, x) => (
          <Card key={x} style={{ gap: 5 }}>
            <View style={{ flexDirection: "row", gap: 10, justifyContent: "space-between" }}><Txt weight="medium" style={{ flex: 1 }}>{i.name || "–"}</Txt><Pill tone={TONE[i.status]} label={t(`imp.st.${i.status}`)} /></View>
            {!!i.roomOf && <Muted>{t("props.roomOf", { name: i.roomOf })}</Muted>}
            {!!(i.licence || i.address) && <Muted>{[i.licence, i.address].filter(Boolean).join(" · ")}</Muted>}
            {!!i.problem && <Txt size="small" color="#fca5a5">{i.problem}</Txt>}
            {i.skipped.length > 0 && <Txt size="small" color="#fcd34d">{t("imp.leftOut", { what: i.skipped.join("; ") })}</Txt>}
          </Card>
        ))}
      </Screen>
    );
  }
  return (
    <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="check" label={t("imp.check")} disabled={!file && !text.trim()} busy={busy} onPress={() => run(false)} /></>}>
      <Muted>{t("imp.intro")}</Muted>
      <Card style={{ gap: 11 }}>
        <Txt weight="semi">1. {t("imp.step1")}</Txt>
        <Muted>{t("imp.step1Text")}</Muted>
        <LinkText label={t("imp.template")} onPress={() => attempt(() => openFile("/api/host/properties/import", "eco-tax-pay-properties.csv", "text/csv", "share"))} />
        <Muted>{t("imp.roomsHint")}</Muted>
      </Card>
      <Card style={{ gap: 13 }}>
        <Txt weight="semi">2. {t("imp.step2")}</Txt>
        <Muted>{t("imp.step2Text")}</Muted>
        <Select label={t("pf.country")} value={code} options={rates.countries.map((c) => ({ value: c.code, label: `${c.flag} ${c.label}` }))} onChange={(c) => { setCode(c); setRegionId(""); setAccId(""); }} />
        <Select label={t("pf.city")} value={region.id} disabled={country.regions.length === 1} options={country.regions.map((r) => ({ value: r.id, label: r.name }))} onChange={(r) => { setRegionId(r); setAccId(""); }} />
        <Select label={t("pf.accType")} value={acc.id} options={region.accommodationTypes.map((a) => ({ value: a.id, label: t.raw(`a:${a.label}`) }))} onChange={setAccId} />
      </Card>
      <Card style={{ gap: 13 }}>
        <Txt weight="semi">3. {t("imp.step3")}</Txt>
        <Muted>{t("imp.step3Text")}</Muted>
        <Btn kind="secondary" icon="upload" label={file?.name ?? t("imp.choose")} onPress={() => attempt(async () => { const f = await pickFile(TYPES); if (f) setFile(f); })} />
        {!file && <Input label={t("imp.paste")} value={text} onChangeText={setText} multiline placeholder={t("imp.pastePh")} autoCapitalize="none" autoCorrect={false} testID="paste" />}
      </Card>
    </Screen>
  );
}
