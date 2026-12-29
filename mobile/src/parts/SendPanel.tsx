import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import QRCode from "qrcode";
import { useMemo, useState } from "react";
import { Platform, Share, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import type { CuratedLocale } from "@/i18n/config";
import { guestMessage, type MessageData } from "@/lib/sendMessage";
import { LANGUAGES, translatorFor, useI18n } from "~/i18n";
import { useMe } from "~/lib/session";
import { Btn, buzz, Card, Icon, Muted, Select, Txt, useToast } from "~/ui";
import { C, R } from "~/ui/theme";

/** The finished link with a ready message in the guest's language: share, WhatsApp, email, copy or QR code. */
export function SendPanel({ url: plain, email, phone, updated, ...d }: Omit<MessageData, "url"> & { url: string; email?: string; phone?: string; updated?: boolean }) {
  const { t, m, locale } = useI18n();
  const { host } = useMe();
  const toast = useToast();
  const [lang, setLang] = useState<CuratedLocale>(locale);
  const url = `${plain}?lang=${lang}`;
  const tg = translatorFor(lang);
  const { subject, message } = guestMessage(
    { message: tg("send.message"), subject: tg("send.subject"), quickMessage: tg("send.messageQuick"), quickMessageAnon: tg("send.messageQuickAnon"), defaultTax: tg("quick.defaultTax"), host: host.businessName || host.name },
    lang, { ...d, url },
  );
  const copy = async (text: string) => { await Clipboard.setStringAsync(text); buzz("good"); toast(t("common.copied")); };
  const digits = (phone ?? "").replace(/\D/g, "");
  const enc = encodeURIComponent;
  const first = d.guestName.trim().split(/\s+/)[0];

  return (
    <>
      <View style={{ alignItems: "center", gap: 10, paddingVertical: 14 }}>
        <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: "rgba(52,211,153,0.13)", alignItems: "center", justifyContent: "center" }}><Icon name="check" size={26} color={C.green} stroke={2.4} /></View>
        <Txt size="title" weight="semi" center accessibilityRole="header" testID="link-ready">{t(updated ? "edit.done" : "send.ready", { amount: d.amount })}</Txt>
        <Muted center>{updated ? t("edit.doneSub") : d.quick ? t("send.forQuick") : t("send.forProperty", { property: d.propertyName, name: first || t("send.yourGuest") })}</Muted>
      </View>
      <Card style={{ gap: 14 }}>
        <Select label={t("send.guestLanguage").replace(/\s*:$/, "")} value={lang} options={LANGUAGES.map(([value, label]) => ({ value, label }))} onChange={setLang} />
        <View style={{ gap: 7 }}>
          <Txt size="small" weight="medium">{t("send.messageTitle")}</Txt>
          <View style={{ backgroundColor: C.surface2, borderRadius: R.md, borderWidth: 1, borderColor: C.line, padding: 14 }}><Txt size="small" selectable testID="message">{message}</Txt></View>
        </View>
        {Platform.OS === "web" ? null : <Btn full icon="upload" label={m("m.share")} onPress={() => Share.share({ message, title: subject }, { subject }).catch(() => undefined)} />}
        <Btn full kind={Platform.OS === "web" ? "primary" : "secondary"} icon="copy" label={t("send.copyMessage")} onPress={() => copy(message)} />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Btn style={{ flex: 1 }} kind="secondary" label="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${digits}?text=${enc(message)}`)} />
          <Btn style={{ flex: 1 }} kind="secondary" icon="mail" label={t("common.email")} onPress={() => Linking.openURL(`mailto:${enc(email ?? "")}?subject=${enc(subject)}&body=${enc(message)}`)} />
        </View>
        <Btn full kind="quiet" icon="link" label={t("send.copyLinkOnly")} onPress={() => copy(url)} />
      </Card>
      <Card style={{ alignItems: "center", gap: 14 }}>
        <Qr text={url} label={t("send.qrAlt")} />
        <Muted center>{t("send.qr")}</Muted>
      </Card>
    </>
  );
}

function Qr({ text, label }: { text: string; label: string }) {
  const { size, path } = useMemo(() => {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
    let d = "";
    for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { size: modules.size, path: d };
  }, [text]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ backgroundColor: "#fff", borderRadius: R.lg, padding: 14 }}>
      <Svg width={176} height={176} viewBox={`0 0 ${size} ${size}`}><Rect width={size} height={size} fill="#fff" /><Path d={path} fill="#000" /></Svg>
    </View>
  );
}
