import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { platformName } from "@/lib/platforms";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { usePlace } from "~/lib/place";
import { refreshAll, useApi } from "~/lib/query";
import type { Stays } from "~/lib/types";
import { PlaceSwitch } from "~/parts/PlaceSwitch";
import { StayRow } from "~/parts/StayRow";
import { Btn, Card, Empty, Head, Loaded, Muted, Note, Row, Screen, Seg, useErrorText, useToast } from "~/ui";

const STEP = 30;
export default function StaysScreen() {
  const { t, day } = useI18n();
  const place = usePlace();
  const toast = useToast();
  const errorText = useErrorText();
  const query = useApi<Stays>(["stays", place.id], `/api/mobile/v1/stays?property=${place.id}`, { keep: true });
  const [month, setMonth] = useState("all");
  const [show, setShow] = useState(STEP);
  const [errors, setErrors] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const post = async (body: object) => {
    setBusy(true);
    try {
      await api("/api/mobile/v1/stays", { method: "POST", body });
      await refreshAll();
    } catch (e) {
      toast(errorText(e), "bad");
    }
    setBusy(false);
  };
  return (
    <Screen refresh={query.refetch} refreshing={query.isFetching}>
      <PlaceSwitch />
      <Loaded query={query}>
        {(d) => {
          if (!d.connected) return <Empty icon="calendar" text={t("upcoming.connectIntro")}><Btn small icon="plus" label={t("upcoming.connect")} onPress={() => router.push("/calendars")} /></Empty>;
          const months = [...new Set(d.stays.map((s) => s.checkIn.slice(0, 7)))];
          const at = months.includes(month) ? month : "all";
          const list = at === "all" ? d.stays : d.stays.filter((s) => s.checkIn.startsWith(at));
          return (
            <>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                <Btn small kind="secondary" icon="refresh" label={busy ? t("connect.syncing") : t("upcoming.syncNow")} busy={busy} onPress={() => post({ action: "sync" })} />
                <Btn small kind="quiet" icon="calendar" label={t("upcoming.manage")} onPress={() => router.push("/calendars")} />
              </View>
              {d.errors.length > 2 && <Note tone="warn" onPress={() => setErrors(!errors)}>{t("upcoming.calErrors", { count: d.errors.length })}</Note>}
              {(errors || d.errors.length <= 2) && d.errors.map((e, i) => <Note key={i} tone="warn">{`${t("upcoming.calError", { platform: platformName(e.source), name: e.propertyName })} ${e.text}`}</Note>)}
              {months.length > 1 && <Seg scroll value={at} onChange={(v) => { setMonth(v); setShow(STEP); }} options={[{ value: "all", label: t("upcoming.view.all"), count: d.stays.length }, ...months.map((x) => ({ value: x, label: day(`${x}-01`, { month: "short", year: "numeric" }), count: d.stays.filter((s) => s.checkIn.startsWith(x)).length }))]} />}
              {list.length ? <Card pad={false}>{list.slice(0, show).map((s, i) => <StayRow key={s.key} s={s} first={!i} />)}</Card> : <Empty icon="calendar" text={t("upcoming.none")} />}
              {list.length > show && <Btn small kind="secondary" label={t("upcoming.more", { count: Math.min(STEP, list.length - show) })} onPress={() => setShow(show + STEP)} />}
              {d.stays.some((s) => s.source === "booking") && <Muted>{t("upcoming.bookingNote")}</Muted>}
              {d.removed.length > 0 && <Head title={t("upcoming.removedList", { count: d.removed.length })} action={removed ? t("common.close") : t("upcoming.view")} onAction={() => setRemoved(!removed)} />}
              {removed && <Card pad={false}>{d.removed.map((s, i) => <Row key={s.key} title={s.name || s.propertyName} sub={`${day(s.checkIn)} → ${day(s.checkOut)} · ${platformName(s.source)}`} last={i === d.removed.length - 1} right={<Btn small kind="secondary" icon="undo" label={t("upcoming.restore")} disabled={busy} onPress={() => post({ action: "restore", key: s.key })} />} />)}</Card>}
            </>
          );
        }}
      </Loaded>
    </Screen>
  );
}
