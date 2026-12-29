import { useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { addMonths, today } from "~/lib/dates";
import { Btn, Muted, Seg, Select, Sheet } from "~/ui";

export type Range = { from: string; to: string }; // "YYYY-MM" or ""
const PAST = 36;
/** Which stays to show, by month of check-in: the same choice as on the website. */
export function useRangeLabel() {
  const { t, day } = useI18n();
  const name = (x: string, empty: string) => (x ? day(`${x}-01`, { month: "short", year: "numeric" }) : empty);
  return (r: Range) => (r.from || r.to ? t("range.summary", { from: name(r.from, t("range.start")), to: name(r.to, t("range.end")) }) : "");
}
export function MonthRange({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const { t, m, day } = useI18n();
  const label = useRangeLabel()(value);
  const [open, setOpen] = useState(false);
  const now = today().slice(0, 7);
  const options = [{ value: "-", label: "–" }, ...Array.from({ length: PAST + 13 }, (_, i) => addMonths(now, 12 - i)).map((x) => ({ value: x, label: day(`${x}-01`, { month: "long", year: "numeric" }) }))];
  const y = Number(now.slice(0, 4));
  const quick = [{ value: `${y}-01:${y}-12`, label: t("range.year", { year: y }) }, { value: `${y - 1}-01:${y - 1}-12`, label: t("range.year", { year: y - 1 }) }];
  const set = (r: Range) => onChange(r.from && r.to && r.from > r.to ? { from: r.to, to: r.from } : r);
  return (
    <>
      <Btn small kind="secondary" icon="calendar" label={label || m("m.filters")} onPress={() => setOpen(true)} style={{ alignSelf: "flex-start" }} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("range.label")}>
        <Seg options={quick} value={`${value.from}:${value.to}`} onChange={(v) => { const [from, to] = v.split(":"); onChange({ from, to }); }} />
        <Select label={t("range.from")} value={value.from || "-"} options={options} onChange={(v) => set({ ...value, from: v === "-" ? "" : v })} />
        <Select label={t("range.to")} value={value.to || "-"} options={options} onChange={(v) => set({ ...value, to: v === "-" ? "" : v })} />
        <Muted>{label}</Muted>
        <View style={{ gap: 6 }}>
          <Btn full label={m("m.done")} onPress={() => setOpen(false)} />
          {!!label && <Btn full kind="quiet" label={t("range.clear")} onPress={() => { onChange({ from: "", to: "" }); setOpen(false); }} />}
        </View>
      </Sheet>
    </>
  );
}
