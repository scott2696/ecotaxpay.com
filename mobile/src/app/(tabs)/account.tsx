import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Platform, View } from "react-native";
import { LANGUAGES, useI18n } from "~/i18n";
import { useLock } from "~/lib/lock";
import { useMe, useSession } from "~/lib/session";
import { LanguageSheet } from "~/parts/LanguageButton";
import { usePlanStatus } from "~/parts/planStatus";
import { Card, Confirm, Head, Muted, Pill, Row, Screen, Toggle, Txt, useToast } from "~/ui";
import { C, R } from "~/ui/theme";

export default function Account() {
  const { t, m, locale } = useI18n();
  const me = useMe();
  const { signOut } = useSession();
  const lock = useLock();
  const toast = useToast();
  const plan = usePlanStatus(me.host);
  const [language, setLanguage] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const web = (path: string) => () => void WebBrowser.openBrowserAsync(`${me.site.url}${path}`);
  const h = me.host;
  const switchLock = async () => { if ((await lock.set(!lock.on)) === "none") toast(m("m.lockNone"), "bad"); };
  return (
    <Screen tab>
      <Txt size="title" weight="semi" accessibilityRole="header">{t("nav.account")}</Txt>
      <Card style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        <View accessible={false} style={{ width: 50, height: 50, borderRadius: R.lg, backgroundColor: C.soft, borderWidth: 1, borderColor: C.lineStrong, alignItems: "center", justifyContent: "center" }}><Txt size="h2" weight="semi" maxFontSizeMultiplier={1}>{(h.businessName || h.name).trim().charAt(0).toUpperCase()}</Txt></View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt weight="semi">{h.businessName || h.name}</Txt>
          <Muted>{h.email}</Muted>
          <Pill label={plan.label} tone={plan.tone} />
        </View>
      </Card>
      <Card pad={false}>
        <Row icon="user" title={t("account.details")} onPress={() => router.push("/account/details")} />
        <Row icon="wallet" title={t("nav.methods")} onPress={() => router.push("/methods")} />
        <Row icon="calendar" title={t("nav.calendars")} onPress={() => router.push("/calendars")} />
        <Row icon="card" title={t("account.subscription")} onPress={() => router.push("/account/subscription")} />
        <Row icon="download" title={m("m.exports")} onPress={() => router.push("/exports")} />
        <Row icon="receipt" title={t("statement.button")} onPress={() => router.push("/statement")} last />
      </Card>
      <Head title={m("m.security")} />
      <Card pad={false}>
        <Row icon="bell" title={m("m.notifications")} onPress={() => router.push("/account/notifications")} />
        {Platform.OS !== "web" && <Row icon="shield" title={m("m.lock")} sub={m("m.lockSub")} right={<Toggle on={lock.on} label={m("m.lock")} onPress={switchLock} />} />}
        <Row icon="lock" title={t("account.changePassword")} onPress={() => router.push("/account/password")} />
        <Row icon="globe" title={m("m.language")} value={LANGUAGES.find(([l]) => l === locale)![1]} onPress={() => setLanguage(true)} last />
      </Card>
      <Head title={m("m.support")} />
      <Card pad={false}>
        <Row icon="mail" title={m("m.emailSupport")} sub={me.site.support} onPress={() => Linking.openURL(`mailto:${me.site.support}`)} />
        <Row icon="shield" title={m("m.privacy")} onPress={web("/privacy")} />
        <Row icon="file" title={m("m.terms")} onPress={web("/terms")} last />
      </Card>
      <Card pad={false}><Row icon="logout" title={t("nav.logout")} danger last onPress={() => setLeaving(true)} /></Card>
      <Muted center size="tiny">EcoTaxPay · {m("m.version", { version: Constants.expoConfig?.version ?? "" })}</Muted>
      <LanguageSheet open={language} onClose={() => setLanguage(false)} />
      <Confirm open={leaving} onClose={() => setLeaving(false)} title={m("m.logoutAsk")} yes={t("nav.logout")} onYes={signOut} />
    </Screen>
  );
}
