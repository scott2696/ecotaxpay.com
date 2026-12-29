import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { View } from "react-native";
import { capSummary, rateSummary } from "@/lib/explain";
import { regionNote } from "@/lib/format";
import { useI18n } from "~/i18n";
import { today } from "~/lib/dates";
import { useApi } from "~/lib/query";
import type { Rates } from "~/lib/types";
import { Card, Divider, Input, LinkText, Loaded, Muted, Screen, Txt } from "~/ui";

const plain = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export default function RatesScreen() {
  const { t, day } = useI18n();
  const query = useApi<Rates>(["rates"], "/api/mobile/v1/rates", { staleTime: 3_600_000 });
  const [q, setQ] = useState("");
  const now = today();
  return (
    <Screen>
      <Muted>{t("rates.intro", { other: t("pf.other"), date: day(now, { day: "numeric", month: "long", year: "numeric" }) })}</Muted>
      <Input value={q} onChangeText={setQ} placeholder={t("find.search")} accessibilityLabel={t("find.search")} autoCorrect={false} testID="search" />
      <Loaded query={query}>
        {(d) => d.countries.flatMap((c) => c.regions.filter((r) => plain(`${c.label} ${c.name} ${r.name}`).includes(plain(q.trim()))).map((r) => {
          const groups = new Map(r.accommodationTypes.map((a) => [a.guestLabel ?? a.label, a] as const).reverse()); // types that pay the same are one line
          return (
            <Card key={r.id} style={{ gap: 9 }}>
              <View><Txt weight="semi">{c.flag} {r.name.split(" (")[0]}</Txt><Muted>{c.label} · {r.taxName}</Muted></View>
              {[...groups].reverse().map(([label, acc]) => {
                const cap = capSummary(r, acc, now, t);
                return <View key={label} style={{ gap: 2 }}><Divider /><Muted style={{ marginTop: 7 }}>{t.raw(`g:${label}`)}</Muted><Txt size="small" weight="medium">{rateSummary(r, acc, now, t)}</Txt><Muted size="tiny">{cap ? `✓ ${cap}` : t("props.noCap")}</Muted></View>;
              })}
              <Divider />
              <Muted size="tiny">{[r.minTaxableAge && t("explain.childrenFree", { age: r.minTaxableAge }), t("pf.checked", { date: r.verifiedOn }), r.notes && regionNote(r.id, r.notes, t)].filter(Boolean).join(" ")}</Muted>
              {r.sources.slice(0, 2).map((s) => <LinkText key={s} label={s.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]} onPress={() => WebBrowser.openBrowserAsync(s)} />)}
            </Card>
          );
        }))}
      </Loaded>
    </Screen>
  );
}
