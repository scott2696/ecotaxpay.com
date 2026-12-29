// App lock: Face ID, fingerprint or the phone's PIN when the app opens, and after a minute away.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AppState, Keyboard, Platform, StyleSheet, View } from "react-native";
import { useI18n } from "~/i18n";
import { Btn, Logo } from "~/ui";
import { Over } from "~/ui/Over";
import { C } from "~/ui/theme";
import { useSession } from "./session";

const KEY = "etp:lock";
const AWAY = 60_000;
const Ctx = createContext<{ on: boolean; set: (on: boolean) => Promise<"ok" | "none" | "no"> } | null>(null);

export const savedLock = async () => Platform.OS !== "web" && (await AsyncStorage.getItem(KEY).catch(() => null)) === "1";

export function LockProvider({ initial, children }: { initial: boolean; children: ReactNode }) {
  const { status } = useSession();
  const { m, t } = useI18n();
  const [on, setOn] = useState(initial);
  const [locked, setLocked] = useState(initial);
  const [covered, setCovered] = useState(false); // hides guests' details in the app switcher
  const left = useRef(0);
  const asking = useRef(false);

  const ask = useCallback(async () => {
    if (asking.current) return false;
    asking.current = true;
    try {
      return (await LocalAuthentication.authenticateAsync({ promptMessage: m("m.unlock"), cancelLabel: t("common.cancel") })).success;
    } finally {
      asking.current = false;
    }
  }, [m, t]);
  const unlock = useCallback(async () => {
    if (await ask()) setLocked(false);
  }, [ask]);

  useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener("change", (s) => {
      setCovered(s !== "active" && !asking.current);
      if (s === "background" && !asking.current) left.current = Date.now();
      if (s === "active" && left.current && Date.now() - left.current > AWAY) setLocked(true);
      if (s === "active") left.current = 0;
    });
    return () => sub.remove();
  }, [on]);
  const needed = locked && status === "in";
  useEffect(() => {
    if (!needed) return;
    Keyboard.dismiss();
    void unlock();
  }, [needed, unlock]);
  // Logged out: the next login starts unlocked (the password was just typed).
  useEffect(() => {
    if (status === "out") setLocked(false);
  }, [status]);

  const set = useCallback(async (next: boolean) => {
    if (next && (await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return "none" as const;
    if (!(await ask())) return "no" as const; // turning it on or off both need the phone's owner
    await AsyncStorage.setItem(KEY, next ? "1" : "0");
    setOn(next);
    return "ok" as const;
  }, [ask]);

  return (
    <Ctx value={{ on, set }}>
      {children}
      {(needed || (covered && status === "in")) && (
        <Over block>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, alignItems: "center", justifyContent: "center", gap: 28 }]} accessibilityViewIsModal>
            <Logo size={84} />
            {needed && <Btn label={m("m.unlock")} icon="lock" onPress={unlock} />}
          </View>
        </Over>
      )}
    </Ctx>
  );
}
export const useLock = () => use(Ctx)!;
