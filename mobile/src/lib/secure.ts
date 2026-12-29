// The login is kept in the phone's own secure storage (iOS Keychain / Android Keystore), readable only
// on this phone while it is unlocked.
import * as SecureStore from "expo-secure-store";

const opts = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export const getSecret = (key: string) => SecureStore.getItemAsync(key, opts).catch(() => null);
export const setSecret = (key: string, value: string) => SecureStore.setItemAsync(key, value, opts);
export const dropSecret = (key: string) => SecureStore.deleteItemAsync(key, opts).catch(() => undefined);
