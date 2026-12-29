import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { usePlace } from "~/lib/place";
import { useApi } from "~/lib/query";
import { useMe, useSession } from "~/lib/session";
import type { Dashboard, Money } from "~/lib/types";
import { PaymentRow } from "~/parts/PaymentRow";
import { PlaceSwitch } from "~/parts/PlaceSwitch";
import { StayRow } from "~/parts/StayRow";
import { TaxChart } from "~/parts/TaxChart";
import { Btn, Card, Divider, Empty, Head, Icon, LinkText, Loaded, Logo, Muted, Note, Screen, Txt, type IconName } from "~/ui";
import { C } from "~/ui/theme";

export default function Home() {
  const { t, m, money, day, locale } = useI18n();
  const me = useMe();
  const { recheck } = useSession();
  const place = usePlace();
  const [how, setHow] = useState(false);
  const query = useApi<Dashboard>(["dashboard", place.id, locale], `/api/mobile/v1/dashboard?property=${place.id}`, { keep: true });
  const now = new Date();
  const hour = now.getHours();
  const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const plan = me.host.plan;
  const sum = (v: Money[], fallback = "EUR") => v.map((x) => money(x.cents, x.currency)).join(" + ") || money(0, fallback);
  const list = (status: string) => () => router.navigate({ pathname: "/payments", params: { status } });

  return (
    <Screen tab refresh={() => Promise.all([query.refetch(), recheck()])} refreshing={query.isFetching}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Muted>{day(local, { weekday: "long", day: "numeric", month: "long" })}</Muted>
          <Txt size="title" weight="semi" accessibilityRole="header">{place.name ?? t(hour < 12 ? "dash.hello.morning" : hour < 18 ? "dash.hello.afternoon" : "dash.hello.evening", { name: me.host.name.split(/\s+/)[0] || me.host.name })}</Txt>
        </View>
        <Logo size={38} />
      </View>
      <PlaceSwitch />

      {!me.hasMethods && <Note tone="warn" icon="wallet" onPress={() => router.push("/methods")}>{t("banner.methods")}</Note>}
      {plan.status === "trialing" && plan.periodEnd && !plan.admin && <Note icon="clock" onPress={() => router.push("/account/subscription")}>{m("m.trialEnds", { date: day(plan.periodEnd, { day: "numeric", month: "long" }) })}</Note>}

      <Loaded query={query}>
        {(d) => (
          <>
            {d.counts.confirm > 0 && <Note tone="warn" icon="clock" onPress={list("confirm")}>{t.plural("nav.toConfirm", d.counts.confirm)}</Note>}
            {d.suggestStripe && <Note tone="info" icon="zap" onPress={() => router.push("/methods")}>{t("hook.prompt")}</Note>}

            <Card style={{ gap: 18 }}>
              <View style={{ gap: 4 }}>
                <Muted>{t("dash.stat.tax")}</Muted>
                <Txt size="hero" weight="semi" num adjustsFontSizeToFit numberOfLines={d.tax.length > 1 ? 2 : 1} testID="tax-total">{sum(d.tax)}</Txt>
              </View>
              <TaxChart monthly={d.monthly} currency={d.tax[0]?.currency ?? "EUR"} />
              <Divider />
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <Muted>{m("m.outstanding")}</Muted>
                <Txt weight="semi" num style={{ flexShrink: 1, textAlign: "right" }}>{sum(d.outstanding, d.tax[0]?.currency)}</Txt>
              </View>
            </Card>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Stat label={t("dash.stat.paid")} value={d.counts.paid} onPress={list("paid")} />
              <Stat label={t("dash.stat.awaiting")} value={d.counts.waiting} onPress={list("waiting")} />
              <Stat label={t("dash.stat.toConfirm")} value={d.counts.confirm} onPress={list("confirm")} />
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Quick icon="plus" label={t("dash.newLink")} onPress={() => router.push(place.id ? { pathname: "/new", params: { property: place.id } } : "/new")} />
              <Quick icon="zap" label={t("quick.tab.quick")} onPress={() => router.push({ pathname: "/new", params: { quick: "1" } })} />
              <Quick icon="calendar" label={t("upcoming.title")} onPress={() => router.push("/stays")} />
              <Quick icon="receipt" label={t("statement.button")} onPress={() => router.push("/statement")} />
            </View>

            {d.confirm.length > 0 && (
              <>
                <Head title={t("dash.stat.toConfirm")} action={d.counts.confirm > d.confirm.length ? m("m.seeAll") : undefined} onAction={list("confirm")} />
                <Card pad={false}>{d.confirm.map((p, i) => <PaymentRow key={p.id} p={p} first={!i} />)}</Card>
              </>
            )}

            <Head title={t("upcoming.title")} action={d.connected && d.stayCount > d.stays.length ? m("m.seeAll") : undefined} onAction={() => router.push("/stays")} />
            {!d.connected ? (
              <Empty icon="calendar" text={t("upcoming.connectIntro")}><Btn small kind="secondary" icon="plus" label={t("upcoming.connect")} onPress={() => router.push("/calendars")} /></Empty>
            ) : d.stays.length ? (
              <Card pad={false}>{d.stays.map((x, i) => <StayRow key={x.key} s={x} first={!i} />)}</Card>
            ) : (
              <Empty icon="calendar" text={t("upcoming.none")} />
            )}

            <Head title={m("m.recent")} action={d.recent.length ? m("m.seeAll") : undefined} onAction={list("")} />
            {d.recent.length ? <Card pad={false}>{d.recent.map((p, i) => <PaymentRow key={p.id} p={p} first={!i} />)}</Card> : (
              <Empty icon="link" text={t("form.pageSub")}><Btn small icon="plus" label={t("dash.newLink")} onPress={() => router.push("/new")} /></Empty>
            )}

            {d.byRegion.length > 0 && (
              <Card style={{ gap: 12 }}>
                <Txt weight="semi" accessibilityRole="header">{t("dash.byDestination")}</Txt>
                {d.byRegion.map((r) => (
                  <View key={r.name} style={{ flexDirection: "row", justifyContent: "space-between", gap: 14 }}>
                    <Muted style={{ flex: 1 }}>{r.name}</Muted>
                    <Txt size="small" weight="semi" num>{money(r.cents, r.currency)}</Txt>
                  </View>
                ))}
                <LinkText label={m("m.exports")} onPress={() => router.push("/exports")} />
              </Card>
            )}

            <Card onPress={() => setHow(!how)} label={t("howPaid.title")} style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <Icon name="bank" size={17} color={C.muted} />
                <Txt weight="medium" style={{ flex: 1 }}>{t("howPaid.title")}</Txt>
                <Icon name={how ? "chevronDown" : "chevronRight"} size={16} color={C.muted} />
              </View>
              {how && (
                <>
                  {([1, 2, 3, 4] as const).map((n) => <Muted key={n}>{n}. {t(`howPaid.step${n}`)}</Muted>)}
                  <Note tone="warn">{t("howPaid.warning")}</Note>
                </>
              )}
            </Card>
          </>
        )}
      </Loaded>
    </Screen>
  );
}

function Stat({ label, value, onPress }: { label: string; value: number; onPress: () => void }) {
  return (
    <Card onPress={onPress} label={`${label}: ${value}`} style={{ flex: 1, padding: 13, gap: 4 }}>
      <Txt size="title" weight="semi" num>{value}</Txt>
      <Muted size="tiny" maxFontSizeMultiplier={1.3}>{label}</Muted>
    </Card>
  );
}
function Quick({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} label={label} style={{ flex: 1, paddingHorizontal: 5, paddingVertical: 13, alignItems: "center", gap: 8 }}>
      <Icon name={icon} size={20} />
      <Txt size="tiny" weight="medium" center color={C.muted} maxFontSizeMultiplier={1.2} numberOfLines={3}>{label}</Txt>
    </Card>
  );
}
