import { router } from "expo-router";
import { useDeferredValue, useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { useApi } from "~/lib/query";
import { useMe } from "~/lib/session";
import type { PropertyList, PropertyView } from "~/lib/types";
import { platformName } from "@/lib/platforms";
import { Btn, Card, Empty, IconBtn, Input, Loaded, Muted, Note, Pill, Row, Screen, Sheet, Txt } from "~/ui";
import { C } from "~/ui/theme";

const plain = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export default function Properties() {
  const { t, m } = useI18n();
  const me = useMe();
  const query = useApi<PropertyList>(["properties"], "/api/mobile/v1/properties");
  const [q, setQ] = useState("");
  const search = plain(useDeferredValue(q.trim()));
  const [menu, setMenu] = useState(false);
  const go = (path: string) => () => { setMenu(false); router.push(path as never); };
  const d = query.data;
  const full = !!d && d.limit !== null && d.used >= d.limit;
  return (
    <Screen tab refresh={query.refetch} refreshing={query.isFetching}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Txt size="title" weight="semi" accessibilityRole="header" style={{ flex: 1 }}>{m("m.properties")}</Txt>
        <IconBtn name="plus" label={t("props.add")} onPress={() => setMenu(true)} />
      </View>
      <Loaded query={query}>
        {(list) => {
          // A room is found by its own name or its property's.
          const nameOf = new Map(list.properties.map((p) => [p.id, p.name]));
          const shown = search ? list.properties.filter((p) => plain(`${p.name} ${p.info?.place ?? ""} ${nameOf.get(p.roomOf ?? "") ?? ""}`).includes(search)) : list.properties;
          return (
            <>
              {list.limit !== null && <Muted>{t("props.used", { count: list.used, limit: list.limit })}</Muted>}
              {list.properties.length > 6 && <Input value={q} onChangeText={setQ} placeholder={t("switch.search")} accessibilityLabel={t("switch.search")} autoCorrect={false} />}
              {!list.properties.length ? (
                <Empty icon="building" text={t("props.empty")}><Btn small icon="plus" label={t("props.add")} onPress={go("/property/new")} /></Empty>
              ) : shown.length ? shown.map((p) => <Property key={p.id} p={p} parent={nameOf.get(p.roomOf ?? "")} waiting={me.properties.find((x) => x.id === p.id)?.waiting ?? 0} />) : <Empty icon="filter" text={t("switch.none")} />}
            </>
          );
        }}
      </Loaded>
      <Card pad={false}>
        <Row icon="calendar" title={t("nav.calendars")} onPress={go("/calendars")} />
        <Row icon="globe" title={t("rates.title")} onPress={go("/rates")} last />
      </Card>
      <Sheet open={menu} onClose={() => setMenu(false)} title={t("props.add")}>
        {full && <Note tone="warn">{`${m("m.planFull", { limit: d.limit! })} ${t("props.roomsFree")}`}</Note>}
        <Btn full icon="plus" label={t("props.add")} onPress={go("/property/new")} disabled={full && !d.properties.length} />
        <Btn full kind="secondary" icon="upload" label={t("imp.button")} onPress={go("/import")} />
      </Sheet>
    </Screen>
  );
}
function Property({ p, parent, waiting }: { p: PropertyView; parent?: string; waiting: number }) {
  const { t, day } = useI18n();
  const calendars = Object.keys(p.calendars).map(platformName);
  return (
    <Card onPress={() => router.push(`/property/${p.id}`)} label={p.name} style={[{ gap: 9 }, !!p.roomOf && { marginLeft: 22 }]}>
      <View style={{ gap: 2 }}>
        <Txt weight="semi" size="h2">{p.name}</Txt>
        <Muted>{p.info ? `${p.info.flag} ${p.info.own ? t("props.ownRate", { country: `${p.info.place}, ${p.info.country}` }) : `${p.info.place} · ${p.info.accLabel}`}` : t("err.destinationGone")}</Muted>
      </View>
      {p.info && <Txt size="small">{p.info.rate}{` · ${p.info.cap ?? t("props.noCap")}`}</Txt>}
      {p.info?.next && <Txt size="small" color={C.amber}>{t("pf.fromDate", { date: day(p.info.next.from, { day: "numeric", month: "long", year: "numeric" }) })} {p.info.next.rate}{p.info.next.cap ? ` · ${p.info.next.cap}` : ""}</Txt>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {!!parent && <Pill label={t("props.roomOf", { name: parent })} />}
        {waiting > 0 && <Pill tone="info" label={t.plural("nav.toConfirm", waiting)} />}
        <Pill tone={calendars.length ? "good" : "neutral"} label={calendars.length ? t("props.calendars", { list: calendars.join(", ") }) : t("props.none")} />
        <Pill label={p.guideCount ? t.plural("props.guideItems", p.guideCount) : t("props.guideEmpty")} />
        {p.documents !== "off" && <Pill label={t("props.docsBadge", { value: t(`props.docs.${p.documents}`) })} />}
      </View>
    </Card>
  );
}
