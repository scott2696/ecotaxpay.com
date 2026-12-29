import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { calendarErrorText } from "@/lib/format";
import type { CalendarError } from "@/lib/calendar";
import { platformById, PLATFORMS } from "@/lib/platforms";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { refreshAll, useApi } from "~/lib/query";
import type { PropertyList, PropertyView } from "~/lib/types";
import { Btn, buzz, Card, Empty, Input, LinkText, Loaded, Muted, Note, Pill, Screen, Select, Txt, useErrorText } from "~/ui";

type Check = { ok: true; upcoming: number } | { ok: false; error: CalendarError };
/** Booking calendars, property by property. */
export default function Calendars() {
  const { t } = useI18n();
  const { property } = useLocalSearchParams<{ property?: string }>();
  const query = useApi<PropertyList>(["properties"], "/api/mobile/v1/properties");
  const [chosen, setChosen] = useState(property ?? "");
  return (
    <Screen>
      <Loaded query={query}>
        {(d) => {
          if (!d.properties.length) return <Empty icon="building" text={t("connect.addApartmentFirst")}><Btn small icon="plus" label={t("props.add")} onPress={() => router.push("/property/new")} /></Empty>;
          const p = d.properties.find((x) => x.id === chosen) ?? d.properties[0];
          const without = d.properties.filter((x) => !Object.keys(x.calendars).length).length;
          return (
            <>
              <Muted>{t("connect.howGeneric")}</Muted>
              {d.properties.length > 1 && <Select label={t("connect.choose")} hint={without ? t("connect.without", { count: without }) : undefined} value={p.id} options={d.properties.map((x) => ({ value: x.id, label: x.name, indent: !!x.roomOf, sub: Object.keys(x.calendars).length ? t("props.calendars", { list: Object.keys(x.calendars).map((c) => platformById(c)?.name ?? c).join(", ") }) : t("props.none") }))} onChange={setChosen} />}
              <Links key={p.id} p={p} />
            </>
          );
        }}
      </Loaded>
    </Screen>
  );
}
function Links({ p }: { p: PropertyView }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const [links, setLinks] = useState<Record<string, string>>(p.calendars);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Record<string, Check> | null>(null);
  const ids = Object.keys(links);
  async function save() {
    setBusy(true);
    setError("");
    setResults(null);
    try {
      const res = await api<{ results: Record<string, Record<string, Check>> }>("/api/host/calendars", { method: "POST", body: { calendars: { [p.id]: links } } });
      setResults(res.results[p.id] ?? {});
      buzz("good");
      void refreshAll();
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
    }
    setBusy(false);
  }
  const groups = { ota: t("connect.group.ota"), manager: t("connect.group.manager"), other: t("connect.group.other") };
  return (
    <>
      {ids.map((id) => {
        const f = platformById(id);
        if (!f) return null;
        const r = results?.[id];
        return (
          <Card key={id} style={{ gap: 11 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Badge id={id} />
              <Txt weight="semi" style={{ flex: 1 }}>{f.name}</Txt>
              <LinkText label={t("common.remove")} onPress={() => { const { [id]: _, ...rest } = links; setLinks(rest); }} />
            </View>
            <Input accessibilityLabel={t("connect.linkFor", { platform: f.name })} value={links[id]} onChangeText={(v) => setLinks({ ...links, [id]: v })} placeholder={f.placeholder ?? "https://…"} keyboardType="url" autoCapitalize="none" autoCorrect={false} testID={`cal-${id}`} />
            <Muted size="tiny">{f.where ?? t("connect.whereGeneric", { platform: f.name })}</Muted>
            {r && (r.ok ? <Pill tone="good" label={t.plural("connect.found", r.upcoming)} /> : <Note tone="warn">{calendarErrorText(r.error, t)}</Note>)}
          </Card>
        );
      })}
      <Select label={t("connect.addPlatform")} value="" placeholder={t("connect.choosePlatform")} options={PLATFORMS.filter((x) => !(x.id in links)).map((x) => ({ value: x.id, label: x.name, sub: groups[x.group] }))} onChange={(id) => setLinks({ ...links, [id]: "" })} />
      {!!error && <Note tone="bad">{error}</Note>}
      {results && !Object.values(results).some((r) => !r.ok) && <Note tone="good" onPress={() => router.push("/stays")}>{t("connect.savedSynced")}</Note>}
      <Btn full testID="save" label={busy ? t("connect.syncing") : t("connect.save")} busy={busy} disabled={!ids.length && !Object.keys(p.calendars).length} onPress={save} />
    </>
  );
}
function Badge({ id }: { id: string }) {
  const f = platformById(id)!;
  return <View accessible={false} style={{ minWidth: 32, height: 32, paddingHorizontal: 6, borderRadius: 9, backgroundColor: f.color, alignItems: "center", justifyContent: "center" }}><Txt size="small" weight="bold" color="#fff" maxFontSizeMultiplier={1}>{f.mark}</Txt></View>;
}
