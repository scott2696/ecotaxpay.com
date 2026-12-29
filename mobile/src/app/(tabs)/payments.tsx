import { router, useLocalSearchParams } from "expo-router";
import { useDeferredValue, useEffect, useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { usePlace } from "~/lib/place";
import { useApi } from "~/lib/query";
import type { PaymentGroup, PaymentPage } from "~/lib/types";
import { MonthRange, type Range } from "~/parts/MonthRange";
import { PaymentRow } from "~/parts/PaymentRow";
import { PlaceSwitch } from "~/parts/PlaceSwitch";
import { Btn, Card, Empty, Head, IconBtn, Input, Loaded, Muted, Row, Screen, Seg, Txt } from "~/ui";

type Filter = PaymentGroup | "all";
export default function Payments() {
  const { t, m, money } = useI18n();
  const place = usePlace();
  const params = useLocalSearchParams<{ status?: string }>();
  const [status, setStatus] = useState<Filter>("all");
  const [range, setRange] = useState<Range>({ from: "", to: "" });
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [asked, setAsked] = useState<string | undefined>(undefined);
  // Opened from Home or a notification with a status already chosen.
  if (params.status !== undefined && params.status !== asked) {
    setAsked(params.status);
    setStatus((["confirm", "waiting", "paid", "refunded"].includes(params.status) ? params.status : "all") as Filter);
    setPage(1);
  }
  useEffect(() => {
    const timer = setTimeout(() => { setQ(typed.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [typed]);
  const query = new URLSearchParams({ property: place.id, from: range.from, to: range.to, q, status: status === "all" ? "" : status, page: String(page) }).toString();
  const res = useApi<PaymentPage>(["payments", query], `/api/mobile/v1/payments?${query}`, { keep: true });
  const shown = useDeferredValue(res.data);
  const c = shown?.totals;
  const options: { value: Filter; label: string; count?: number }[] = [
    { value: "all", label: t("upcoming.view.all"), count: c && c.paid + c.waiting + c.confirm + c.refunded },
    { value: "confirm", label: t("dash.stat.toConfirm"), count: c?.confirm },
    { value: "waiting", label: t("dash.stat.awaiting"), count: c?.waiting },
    { value: "paid", label: t("dash.stat.paid"), count: c?.paid },
    { value: "refunded", label: t("status.refunded").replace(/^./, (x) => x.toUpperCase()), count: c?.refunded },
  ];
  const filtered = !!(q || range.from || range.to || status !== "all" || place.id);
  return (
    <Screen tab refresh={res.refetch} refreshing={res.isFetching}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Txt size="title" weight="semi" accessibilityRole="header" style={{ flex: 1 }}>{m("m.payments")}</Txt>
        <IconBtn name="download" label={m("m.exports")} onPress={() => router.push("/exports")} />
      </View>
      <Input value={typed} onChangeText={setTyped} placeholder={t("find.placeholder")} accessibilityLabel={t("find.placeholder")} autoCorrect={false} autoCapitalize="none" returnKeyType="search" clearButtonMode="while-editing" testID="search" />
      <Seg scroll value={status} options={options} onChange={(v) => { setStatus(v); setPage(1); }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <PlaceSwitch />
        <MonthRange value={range} onChange={(r) => { setRange(r); setPage(1); }} />
      </View>
      <Loaded query={{ ...res, data: shown }}>
        {(d) => (
          <>
            {d.totals.tax.length > 0 && <Muted testID="list-total">{t("range.paidTax", { amount: d.totals.tax.map((x) => money(x.cents, x.currency)).join(" + "), count: d.totals.paid })}</Muted>}
            {d.rows.length ? (
              <Card pad={false}>{d.rows.map((p, i) => <PaymentRow key={p.id} p={p} first={!i} />)}</Card>
            ) : filtered ? <Empty icon="filter" text={t("find.none")} /> : (
              <Empty icon="link" text={t("form.pageSub")}><Btn small icon="plus" label={t("dash.newLink")} onPress={() => router.push("/new")} /></Empty>
            )}
            {d.pages > 1 && (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <Btn small kind="secondary" icon="chevronLeft" label={t("page.prev")} disabled={d.page <= 1} onPress={() => setPage(d.page - 1)} />
                <Muted>{d.page} / {d.pages}</Muted>
                <Btn small kind="secondary" label={t("page.next")} disabled={d.page >= d.pages} onPress={() => setPage(d.page + 1)} />
              </View>
            )}
            {d.byProperty.length > 0 && !q && (
              <>
                <Head title={t("byprop.title")} />
                <Card pad={false}>
                  {d.byProperty.map((p, i) => (
                    <Row
                      key={p.id || "other"} last={i === d.byProperty.length - 1} icon={p.id ? "building" : "link"} title={p.name || t("byprop.other")}
                      sub={`${p.paid} ${t("dash.stat.paid").toLowerCase()} · ${p.waiting + p.confirm} ${m("m.outstanding").toLowerCase()}`}
                      value={p.tax.map((x) => money(x.cents, x.currency)).join(" + ") || "–"}
                      onPress={p.id ? () => { place.choose(p.id); setPage(1); } : undefined}
                    />
                  ))}
                </Card>
              </>
            )}
          </>
        )}
      </Loaded>
    </Screen>
  );
}
