import type { ErrorBoundaryProps } from "expo-router";
import { getLocales } from "expo-localization";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { Pressable, Text, View } from "react-native";
import { isCurated } from "@/i18n/config";
import { APP_MESSAGES } from "~/i18n/app";
import { translatorFor } from "~/i18n";
import { C } from "~/ui/theme";

/** If a screen ever breaks: say so and offer a retry. It stands alone, because anything else may be what broke. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => void SplashScreen.hideAsync(), []);
  const code = getLocales()[0]?.languageCode ?? "en";
  const lang = isCurated(code) ? code : "en";
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center", gap: 20, padding: 32 }}>
      <Text style={{ color: C.ink, fontSize: 18, textAlign: "center" }}>{translatorFor(lang)("common.error")}</Text>
      <Pressable onPress={() => void retry()} accessibilityRole="button" style={{ backgroundColor: C.accent, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 14 }}>
        <Text style={{ color: C.onAccent, fontSize: 16, fontWeight: "600" }}>{APP_MESSAGES[lang]["m.retry"]}</Text>
      </Pressable>
    </View>
  );
}
