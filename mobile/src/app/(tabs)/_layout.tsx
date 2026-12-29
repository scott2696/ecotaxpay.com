import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "~/i18n";
import { refreshStale } from "~/lib/query";
import { useSession } from "~/lib/session";
import { Icon, tap, type IconName } from "~/ui";
import { C, F, SILVER } from "~/ui/theme";

export default function TabsLayout() {
  const { t, m } = useI18n();
  const { me } = useSession();
  const inset = useSafeAreaInsets();
  const icon = (name: IconName) => function TabIcon({ color }: { color: unknown }) { return <Icon name={name} size={21} color={color as string} />; };
  return (
    <Tabs
      screenListeners={{ focus: () => void refreshStale() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: "#7f838d",
        tabBarStyle: { backgroundColor: "#080a12", borderTopColor: C.lineStrong, borderTopWidth: StyleSheet.hairlineWidth, height: 62 + inset.bottom, paddingTop: 5 },
        tabBarLabelStyle: { fontFamily: F.medium, fontSize: 10.5, lineHeight: 15 },
        tabBarBadgeStyle: { backgroundColor: C.amber, color: C.onAccent, fontFamily: F.semi, fontSize: 10 },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: m("m.home"), tabBarIcon: icon("home") }} />
      <Tabs.Screen name="payments" options={{ title: m("m.payments"), tabBarIcon: icon("coins"), tabBarBadge: me?.toConfirm || undefined, tabBarAccessibilityLabel: me?.toConfirm ? `${m("m.payments")}, ${t.plural("nav.toConfirm", me.toConfirm)}` : m("m.payments") }} />
      <Tabs.Screen
        name="create"
        options={{
          title: "",
          tabBarButton: () => (
            <Pressable onPress={() => { tap(); router.push("/new"); }} accessibilityRole="button" accessibilityLabel={t("dash.newLink")} testID="tab-new" style={({ pressed }) => ({ flex: 1, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
              <View style={{ width: 48, height: 48, borderRadius: 17, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
                <LinearGradient colors={SILVER} style={StyleSheet.absoluteFill} />
                <Icon name="plus" size={23} color={C.onAccent} stroke={2.3} />
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen name="properties" options={{ title: m("m.properties"), tabBarIcon: icon("building") }} />
      <Tabs.Screen name="account" options={{ title: t("nav.account"), tabBarIcon: icon("user") }} />
    </Tabs>
  );
}
