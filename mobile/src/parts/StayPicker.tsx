import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "~/i18n";
import { addDays, addMonths, daysIn, nightsBetween, today } from "~/lib/dates";
import { Btn, IconBtn, Muted, Sheet, tap, Txt } from "~/ui";
import { C, R } from "~/ui/theme";

/** Check-in and check-out in one calendar: tap the first day, then the last. */
export function StayPicker({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const { t, m, day } = useI18n();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(from.slice(0, 7));
  const [start, setStart] = useState(from);
  const [end, setEnd] = useState<string | null>(to);
  const long = (iso: string) => day(iso, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  const show = () => { setStart(from); setEnd(to); setMonth(from.slice(0, 7)); setOpen(true); };
  const pick = (iso: string) => {
    tap();
    if (end || iso <= start) { setStart(iso); setEnd(null); } else setEnd(iso);
  };
  const first = `${month}-01`;
  const blank = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // weeks start on Monday
  const cells = [...Array<null>(blank).fill(null), ...Array.from({ length: daysIn(month) }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  return (
    <>
      <Pressable onPress={() => { tap(); show(); }} accessibilityRole="button" accessibilityLabel={`${t("form.checkIn")} ${long(from)}, ${t("form.checkOut")} ${long(to)}`} testID="stay" style={({ pressed }) => [s.box, pressed && { opacity: 0.7 }]}>
        <View style={{ flex: 1, padding: 13, gap: 2 }}><Muted>{t("form.checkIn")}</Muted><Txt weight="semi">{long(from)}</Txt></View>
        <View style={{ width: 1, backgroundColor: C.line }} />
        <View style={{ flex: 1, padding: 13, gap: 2 }}><Muted>{t("form.checkOut")}</Muted><Txt weight="semi">{long(to)}</Txt></View>
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("form.stay")}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconBtn name="chevronLeft" label={m("m.monthPrev")} onPress={() => setMonth(addMonths(month, -1))} />
          <Txt weight="semi" center style={{ flex: 1 }} accessibilityLiveRegion="polite">{day(first, { month: "long", year: "numeric" })}</Txt>
          <IconBtn name="chevronRight" label={m("m.monthNext")} onPress={() => setMonth(addMonths(month, 1))} />
        </View>
        <View>
          <View style={{ flexDirection: "row" }} accessible={false}>
            {Array.from({ length: 7 }, (_, i) => <Txt key={i} size="tiny" color={C.muted} center style={{ flex: 1, paddingBottom: 6 }} maxFontSizeMultiplier={1.1}>{day(addDays("2024-01-01", i), { weekday: "short" }).slice(0, 3)}</Txt>)}
          </View>
          {weeks.map((week, w) => (
            <View key={w} style={{ flexDirection: "row" }}>
              {week.map((iso, i) => {
                if (!iso) return <View key={i} style={{ flex: 1, height: 46 }} />;
                const edge = iso === start || iso === end;
                const inside = !!end && iso > start && iso < end;
                return (
                  <Pressable key={iso} onPress={() => pick(iso)} accessibilityRole="button" accessibilityLabel={long(iso)} aria-selected={edge || inside} testID={`day-${iso}`} style={{ flex: 1, height: 46, justifyContent: "center", alignItems: "center" }}>
                    {(inside || (edge && !!end)) && <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(255,255,255,0.08)", marginVertical: 3 }, iso === start && { left: "50%" }, iso === end && { right: "50%" }]} />}
                    <View style={[{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" }, edge && { backgroundColor: C.accent }, iso === today() && !edge && { borderWidth: 1, borderColor: C.lineStrong }]}>
                      <Txt num weight={edge ? "semi" : "regular"} color={edge ? C.onAccent : C.ink} maxFontSizeMultiplier={1.2}>{Number(iso.slice(8))}</Txt>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
        <Muted center>{end ? `${long(start)} → ${long(end)} · ${t.plural("line.nights", nightsBetween(start, end))}` : `${long(start)} → …`}</Muted>
        <Btn full label={m("m.done")} disabled={!end} onPress={() => { onChange(start, end!); setOpen(false); }} />
      </Sheet>
    </>
  );
}
const s = StyleSheet.create({ box: { flexDirection: "row", borderWidth: 1, borderColor: C.lineStrong, borderRadius: R.md, backgroundColor: C.surface2 } });
