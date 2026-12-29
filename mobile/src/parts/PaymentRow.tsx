import { router } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { methodTitle, paysOnArrival } from "@/lib/payMethods";
import { capFirst, quoteTitle } from "@/lib/quick";
import { useI18n } from "~/i18n";
import type { PaymentGroup, PaymentView } from "~/lib/types";
import { Icon, Muted, Pill, tap, Txt, type IconName } from "~/ui";
import { C, TONES, type Tone } from "~/ui/theme";

const LOOK: Record<PaymentGroup, { icon: IconName; tone: Tone }> = {
  confirm: { icon: "clock", tone: "info" }, waiting: { icon: "link", tone: "warn" }, paid: { icon: "check", tone: "good" }, refunded: { icon: "undo", tone: "neutral" },
};
export function useStatus() {
  const { t } = useI18n();
  return (p: Pick<PaymentView, "group" | "status" | "paidVia">): { label: string; tone: Tone } => ({
    tone: LOOK[p.group].tone,
    label: capFirst(p.group === "confirm" ? t(paysOnArrival(p.paidVia) ? "status.cashPromised" : "status.reported") : p.group === "waiting" ? t("dash.stat.awaiting") : t(`status.${p.status}`)),
  });
}
/** "Bank transfer", "Revolut"… */
export function useMethodName() {
  const { t } = useI18n();
  return (id?: string) => (id ? methodTitle(id, t as unknown as (k: never) => string) : "");
}

export const PaymentRow = memo(function PaymentRow({ p, first }: { p: PaymentView; first?: boolean }) {
  const { t, money, day } = useI18n();
  const status = useStatus()(p);
  const look = LOOK[p.group];
  const what = p.quote.manual ? capFirst(quoteTitle(p.quote, t)) : p.propertyName || p.quote.regionName;
  const when = p.quote.manual ? t("quick.created", { date: day(p.createdAt) }) : `${day(p.quote.checkIn, { day: "numeric", month: "short" })} – ${day(p.quote.checkOut, { day: "numeric", month: "short", year: "numeric" })}`;
  const name = p.guestName || p.guestEmail || p.reference;
  const total = money(p.quote.totalCents, p.quote.currency);
  return (
    <Pressable
      onPress={() => { tap(); router.push(`/payment/${p.id}`); }}
      accessibilityRole="button" accessibilityLabel={`${name}, ${total}, ${status.label}, ${what}, ${when}`} testID={`payment-${p.id}`}
      style={({ pressed }) => [{ flexDirection: "row", gap: 13, paddingVertical: 14, paddingHorizontal: 16, alignItems: "center" }, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.lineStrong }, pressed && { backgroundColor: C.soft }]}
    >
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: TONES[look.tone].bg, borderWidth: 1, borderColor: TONES[look.tone].line, alignItems: "center", justifyContent: "center" }}>
        <Icon name={look.icon} size={17} color={look.tone === "neutral" ? C.muted : TONES[look.tone].fg} stroke={2} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt weight="medium" numberOfLines={1}>{name}</Txt>
        <Muted numberOfLines={1}>{what}</Muted>
        <Muted size="tiny" numberOfLines={1}>{when}</Muted>
      </View>
      <View style={{ alignItems: "flex-end", gap: 5, maxWidth: "44%" }}>
        <Txt weight="semi" num>{total}</Txt>
        <Pill label={status.label} tone={status.tone} />
      </View>
    </Pressable>
  );
});
