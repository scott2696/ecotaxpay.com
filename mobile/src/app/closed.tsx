import * as Linking from "expo-linking";
import { useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { useMe, useSession } from "~/lib/session";
import { Btn, Logo, Muted, Screen, Txt } from "~/ui";

/** No active plan: the account is closed, as on the website. Nothing is sold in the app, so it only says so. */
export default function Closed() {
  const { t, m } = useI18n();
  const { recheck, signOut } = useSession();
  const me = useMe();
  const [busy, setBusy] = useState(false);
  return (
    <Screen tab>
      <View style={{ alignItems: "center", gap: 16, paddingTop: 110 }}>
        <Logo size={64} />
        <Txt size="title" weight="semi" center accessibilityRole="header">{m("m.closedTitle")}</Txt>
        <Muted size="body" center>{m("m.closedText")}</Muted>
        <Muted center>{t("gate.signedInAs", { email: me.host.email })}</Muted>
        <Btn label={m("m.checkAgain")} icon="refresh" busy={busy} onPress={async () => { setBusy(true); await recheck(); setBusy(false); }} />
        <Btn label={m("m.emailSupport")} kind="secondary" icon="mail" onPress={() => Linking.openURL(`mailto:${me.site.support}`)} />
        <Btn label={t("nav.logout")} kind="quiet" onPress={signOut} />
      </View>
    </Screen>
  );
}
