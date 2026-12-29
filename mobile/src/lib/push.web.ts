export type PushState = "on" | "off" | "denied" | "unavailable";
export const pushState = async (): Promise<PushState> => "unavailable";
export const registerPush = async (_ask: boolean): Promise<PushState> => "unavailable";
export const refreshPush = async () => undefined;
export const unregisterPush = async () => undefined;
export const onNotificationTap = (_open: (path: string) => void) => () => undefined;
export const onNotificationArrive = (_fn: () => void) => () => undefined;
