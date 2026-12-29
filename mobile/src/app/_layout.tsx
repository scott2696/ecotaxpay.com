import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import * as Linking from "expo-linking";
import { DarkTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { CuratedLocale } from "@/i18n/config";
import { I18nProvider, savedLanguage, useI18n } from "~/i18n";
import { LockProvider, savedLock } from "~/lib/lock";
import { PlaceProvider } from "~/lib/place";
import { onNotificationArrive, onNotificationTap } from "~/lib/push";
import { persistOptions, queryClient, refreshAll } from "~/lib/query";
import { SessionProvider, useSession } from "~/lib/session";
import { ToastProvider } from "~/ui";
import { C, F } from "~/ui/theme";

export { ErrorBoundary } from "~/parts/ErrorBoundary";
void SplashScreen.preventAutoHideAsync();

/** The link the app was started with, read before any screen can replace it. Only this app's own screens. */
const startedWith = Linking.getInitialURL().then((url) => {
  if (!url) return null;
  const { scheme, hostname, path } = Linking.parse(url);
  const to = [scheme === "ecotaxpay" ? hostname : "", path].filter(Boolean).join("/");
  return /^(payment|property)\/[\w-]+$|^(payments|properties|account|stays|new)$/.test(to) ? `/${to}` : null;
}).catch(() => null);

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.bg, card: C.bg, text: C.ink, border: C.line, primary: C.accent } };

export default function RootLayout() {
  const [fonts, fontError] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold });
  const [saved, setSaved] = useState<{ lang: CuratedLocale; lock: boolean } | null>(null);
  useEffect(() => {
    void Promise.all([savedLanguage(), savedLock()]).then(([lang, lock]) => setSaved({ lang, lock }));
  }, []);
  if (!saved || (!fonts && !fontError)) return null; // the splash screen is still up
  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions} onSuccess={refreshAll}>
        <I18nProvider initial={saved.lang}>
          <SessionProvider>
            <PlaceProvider>
              <ThemeProvider value={theme}>
                <StatusBar style="light" />
                <LockProvider initial={saved.lock}>
                  <ToastProvider>
                    <Screens />
                  </ToastProvider>
                </LockProvider>
              </ThemeProvider>
            </PlaceProvider>
          </SessionProvider>
        </I18nProvider>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}

let linkUsed = false;
function Screens() {
  const { status, me } = useSession();
  const { t } = useI18n();
  const open = status === "in" && !!me?.host.plan.active;
  useEffect(() => {
    if (status !== "loading") void SplashScreen.hideAsync();
  }, [status]);
  // Opened from a link before the account was loaded (or logged in): go there once it is.
  const waited = useRef(false);
  useEffect(() => {
    if (status === "loading") return;
    if (!open) waited.current = true;
    else if (waited.current) {
      waited.current = false;
      void startedWith.then((to) => { if (to && !linkUsed) router.navigate(to as never); linkUsed = true; });
    } else linkUsed = true;
  }, [status, open]);
  // Tapping a notification opens its payment; one arriving while the app is open refreshes what's on screen.
  useEffect(() => {
    if (!open) return;
    const stop = [onNotificationTap((path) => router.navigate(path as never)), onNotificationArrive(() => void refreshAll())];
    return () => stop.forEach((f) => f());
  }, [open]);
  if (status === "loading") return null;
  const modal = { presentation: "modal" as const };
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerTintColor: C.ink, headerTitleStyle: { fontFamily: F.semi, fontSize: 17 }, headerShadowVisible: false, headerBackButtonDisplayMode: "minimal", contentStyle: { backgroundColor: C.bg }, title: "" }}>
      <Stack.Protected guard={open}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="payment/[id]" options={{ title: t("dash.receipt") }} />
        <Stack.Screen name="new" options={{ ...modal, title: t("dash.newLink") }} />
        <Stack.Screen name="property/[id]" options={{ title: t("nav.apartments") }} />
        <Stack.Screen name="import" options={{ title: t("imp.title") }} />
        <Stack.Screen name="stays" options={{ title: t("upcoming.title") }} />
        <Stack.Screen name="calendars" options={{ title: t("nav.calendars") }} />
        <Stack.Screen name="methods" options={{ title: t("nav.methods") }} />
        <Stack.Screen name="rates" options={{ title: t("rates.title") }} />
        <Stack.Screen name="statement" options={{ ...modal, title: t("statement.title") }} />
        <Stack.Screen name="exports" />
        <Stack.Screen name="account/details" options={{ title: t("account.details") }} />
        <Stack.Screen name="account/subscription" options={{ title: t("account.subscription") }} />
        <Stack.Screen name="account/password" options={{ title: t("account.password") }} />
        <Stack.Screen name="account/notifications" />
      </Stack.Protected>
      <Stack.Protected guard={status === "in" && !!me && !me.host.plan.active}>
        <Stack.Screen name="closed" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={status === "in" && !me}>
        <Stack.Screen name="opening" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={status === "out"}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="forgot" options={{ title: t("forgot.title") }} />
      </Stack.Protected>
    </Stack>
  );
}
