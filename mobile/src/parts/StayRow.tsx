import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { platformName } from "@/lib/platforms";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { refreshAll } from "~/lib/query";
import type { StayView } from "~/lib/types";
import { Btn, buzz, IconBtn, Input, Muted, Note, Pill, Sheet, Txt, useErrorText } from "~/ui";
import { C } from "~/ui/theme";

/** One booking from a connected calendar: who, when, and its payment link (or the button to make one). */
export function StayRow({ s, first }: { s: StayView; first?: boolean }) {
  const { t, m, day, money } = useI18n();
  const errorText = useErrorText();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(s.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const who = s.link?.guestName || s.name;
  const platform = platformName(s.source);
  const short = (iso: string) => day(iso, { day: "numeric", month: "short" });
  async function act(body: object) {
    setBusy(true);
    setError("");
    try {
      await api("/api/mobile/v1/stays", { method: "POST", body });
      await refreshAll();
      buzz("good");
      setOpen(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={[{ paddingHorizontal: 16, paddingVertical: 14, gap: 11 }, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.lineStrong }]}>
      <View style={{ flexDirection: "row", gap: 13 }}>
        <View style={{ width: 46, alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface2, paddingVertical: 5, alignSelf: "flex-start" }} accessible={false}>
          <Txt size="tiny" weight="semi" color={C.muted} maxFontSizeMultiplier={1.1}>{day(s.checkIn, { month: "short" }).toUpperCase()}</Txt>
          <Txt size="h2" weight="semi" num maxFontSizeMultiplier={1.1}>{day(s.checkIn, { day: "numeric" })}</Txt>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt weight="medium" numberOfLines={1}>{who || s.propertyName}</Txt>
          <Muted>{short(s.checkIn)} → {short(s.checkOut)} · {t.plural("line.nights", s.nights)}</Muted>
          <Muted size="tiny">{[platform, who ? s.propertyName : "", s.reservationCode, s.phoneLast4 && t("upcoming.phone", { last4: s.phoneLast4 })].filter(Boolean).join(" · ")}</Muted>
          {s.missing && <View style={{ marginTop: 4 }}><Pill tone="warn" label={t("upcoming.missing", { platform })} /></View>}
        </View>
        <IconBtn name="more" label={m("m.actions")} onPress={() => { setName(s.name ?? ""); setError(""); setOpen(true); }} color={C.muted} />
      </View>
      {s.link ? (
        <Btn small kind="secondary" full icon={s.link.group === "paid" ? "check" : "link"} label={`${s.link.group === "paid" ? t("dash.stat.paid") : s.link.group === "confirm" ? t("dash.stat.toConfirm") : t("upcoming.linkSent")} · ${s.link.guestsToConfirm ? t("dash.guestsToConfirm") : money(s.link.quote.totalCents, s.link.quote.currency)}`} onPress={() => router.push(`/payment/${s.link!.id}`)} />
      ) : (
        <Btn small full icon="plus" label={t("upcoming.createLink")} onPress={() => router.push({ pathname: "/new", params: { property: s.propertyId, checkin: s.checkIn, checkout: s.checkOut, ref: s.reservationCode ?? "", name: s.name ?? "" } })} />
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={`${short(s.checkIn)} → ${short(s.checkOut)}`}>
        {!!error && <Note tone="bad">{error}</Note>}
        {!s.link?.guestName && (
          <>
            <Input label={t("form.guestName")} value={name} onChangeText={setName} maxLength={120} placeholder={t("upcoming.guestNamePh")} />
            <Btn full label={t("upcoming.saveName")} busy={busy} onPress={() => act({ action: "name", key: s.bookingKey, propertyId: s.propertyId, checkIn: s.checkIn, name })} />
          </>
        )}
        <Muted>{s.missing ? t("upcoming.missingHint") : t("upcoming.removeHint")}</Muted>
        <Btn full kind="secondary" icon="x" label={t("upcoming.remove")} disabled={busy} onPress={() => act({ action: "hide", key: s.key })} />
      </Sheet>
    </View>
  );
}
