import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { api } from "./api";
import { dropSecret, getSecret, setSecret } from "./secure";

const KEY = "etp_push";
const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
export type PushState = "on" | "off" | "denied" | "unavailable";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

export async function pushState(): Promise<PushState> {
  if (!Device.isDevice || !projectId) return "unavailable";
  const p = await Notifications.getPermissionsAsync();
  if (!p.granted) return p.canAskAgain ? "off" : "denied";
  return (await getSecret(KEY)) ? "on" : "off";
}

/** Asks for permission (if `ask`) and tells the server where to send this host's notifications. */
export async function registerPush(ask: boolean): Promise<PushState> {
  if (!Device.isDevice || !projectId) return "unavailable";
  if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("default", { name: "EcoTaxPay", importance: Notifications.AndroidImportance.HIGH, lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE });
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && ask && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  if (!p.granted) return p.canAskAgain ? "off" : "denied";
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  await api("/api/mobile/v1/push", { method: "PUT", body: { token: data, platform: Platform.OS } });
  await setSecret(KEY, data);
  return "on";
}

/** After logging in or opening the app: keep the address up to date, only if the host turned notifications on. */
export async function refreshPush() {
  if (await getSecret(KEY)) await registerPush(false).catch(() => undefined);
}

export async function unregisterPush() {
  const token = await getSecret(KEY);
  if (!token) return;
  await dropSecret(KEY);
  await api("/api/mobile/v1/push", { method: "PUT", body: { remove: token } }).catch(() => undefined);
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
}

/** Calls `open` with the screen a tapped notification belongs to, also when the tap started the app. */
export function onNotificationTap(open: (path: string) => void) {
  const go = (r: Notifications.NotificationResponse | null) => {
    const path = r?.notification.request.content.data?.path;
    // Only the app's own screens: a notification can never open an outside address.
    if (typeof path === "string" && /^\/(payment\/[a-z0-9]+|payments(\?status=[a-z]+)?|account\/subscription)$/.test(path)) open(path);
  };
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    go(last);
    Notifications.clearLastNotificationResponse();
  }
  const sub = Notifications.addNotificationResponseReceivedListener(go);
  return () => sub.remove();
}
export function onNotificationArrive(fn: () => void) {
  const sub = Notifications.addNotificationReceivedListener(fn);
  return () => sub.remove();
}
