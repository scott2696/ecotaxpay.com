import { useState } from "react";
import { Pressable, View } from "react-native";
import { useI18n } from "~/i18n";
import type { Dashboard } from "~/lib/types";
import { Muted, tap, Txt } from "~/ui";
import { C } from "~/ui/theme";

const H = 92;
/** Six months of confirmed tax, one bar a month. Tap a month to read its amount. One currency: the host's largest. */
export function TaxChart({ monthly, currency }: { monthly: Dashboard["monthly"]; currency: string }) {
  const { m, money, day } = useI18n();
  const rows = monthly.map((x) => ({ month: x.month, cents: x.totals.find((v) => v.currency === currency)?.cents ?? 0 }));
  const [picked, setPicked] = useState<string | null>(null);
  const max = Math.max(...rows.map((r) => r.cents));
  if (!max) return null;
  const on = rows.find((r) => r.month === picked) ?? rows[rows.length - 1];
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <Muted style={{ flex: 1 }}>{m("m.chart")}</Muted>
        <Txt size="small" weight="medium" num>{day(`${on.month}-01`, { month: "short" })} · {money(on.cents, currency)}</Txt>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {rows.map((r) => {
          const label = day(`${r.month}-01`, { month: "short" });
          return (
            <Pressable key={r.month} onPress={() => { tap(); setPicked(r.month); }} accessibilityRole="button" accessibilityLabel={`${day(`${r.month}-01`, { month: "long", year: "numeric" })}: ${money(r.cents, currency)}`} style={{ flex: 1, alignItems: "center", gap: 6 }}>
              <View style={{ height: H, justifyContent: "flex-end", alignSelf: "stretch", alignItems: "center", borderBottomWidth: 1, borderBottomColor: C.lineStrong }}>
                <View style={{ width: "100%", maxWidth: 24, height: r.cents ? Math.max(4, (r.cents / max) * H) : 0, backgroundColor: r.month === on.month ? "#e4e6ea" : "#7d818b", borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
              </View>
              <Txt size="tiny" color={r.month === on.month ? C.ink : C.muted} maxFontSizeMultiplier={1.15} numberOfLines={1}>{label}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
