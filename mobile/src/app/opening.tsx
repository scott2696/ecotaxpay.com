import { useI18n } from "~/i18n";
import { useSession } from "~/lib/session";
import { Btn, Icon, Logo, Screen, Skeleton, Txt } from "~/ui";
import { View } from "react-native";
import { C } from "~/ui/theme";

/** Logged in, but this phone has nothing saved yet: the account is being fetched (or there's no connection). */
export default function Opening() {
  const { offline, recheck, signOut } = useSession();
  const { t, m } = useI18n();
  return (
    <Screen tab>
      {offline ? (
        <View style={{ alignItems: "center", gap: 18, paddingTop: 140 }}>
          <Icon name="alert" size={28} color={C.muted} />
          <Txt center color={C.muted}>{m("m.noConnection")}</Txt>
          <Btn label={m("m.retry")} icon="refresh" onPress={recheck} />
          <Btn label={t("nav.logout")} kind="quiet" onPress={signOut} />
        </View>
      ) : (
        <>
          <Logo size={30} />
          <Skeleton h={34} style={{ width: "65%", borderRadius: 10 }} />
          <Skeleton h={230} />
          <Skeleton h={70} />
          <Skeleton h={120} />
        </>
      )}
    </Screen>
  );
}
