import * as Linking from "expo-linking";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import type { PushKind } from "@/lib/store";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { pushState, registerPush, unregisterPush, type PushState } from "~/lib/push";
import { queryClient } from "~/lib/query";
import { useMe } from "~/lib/session";
import type { Me } from "~/lib/types";
import { Btn, Card, Muted, Note, Row, Screen, Toggle, useErrorText, useTitle, useToast } from "~/ui";

const KINDS: PushKind[] = ["reported", "paid", "outstanding", "account"];
export default function Notifications() {
  const { m } = useI18n();
  useTitle(m("m.notifications"));
  const { host } = useMe();
  const toast = useToast();
  const errorText = useErrorText();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const check = useCallback(() => void pushState().then(setState), []);
  useEffect(() => {
    check();
    const sub = AppState.addEventListener("change", (s) => s === "active" && check()); // back from the phone's settings
    return () => sub.remove();
  }, [check]);
  const flip = async () => {
    setBusy(true);
    try {
      if (state === "on") { await unregisterPush(); setState("off"); } else setState(await registerPush(true));
    } catch {
      toast(m("m.notifFailed"), "bad");
    }
    setBusy(false);
  };
  // The choice lives with the account, so it shows the same on every phone.
  const off = host.pushOff;
  const setOff = (pushOff: PushKind[]) => queryClient.setQueryData<Me>(["me"], (me) => me && { ...me, host: { ...me.host, pushOff } });
  const choose = async (kind: PushKind) => {
    const before = off;
    const next = off.includes(kind) ? off.filter((k) => k !== kind) : [...off, kind];
    await queryClient.cancelQueries({ queryKey: ["me"] });
    setOff(next);
    try {
      await api("/api/mobile/v1/push", { method: "PUT", body: { off: next } });
      void queryClient.invalidateQueries({ queryKey: ["me"] });
    } catch (e) {
      setOff(before);
      toast(errorText(e), "bad");
    }
  };
  return (
    <Screen>
      <Muted>{m("m.notifIntro")}</Muted>
      {state === "unavailable" && <Note>{m("m.pushOnlyPhone")}</Note>}
      {state === "denied" && <Note tone="warn">{m("m.notifDenied")}</Note>}
      {state === "denied" && <Btn full kind="secondary" icon="settings" label={m("m.openSettings")} onPress={() => Linking.openSettings()} />}
      {(state === "on" || state === "off") && <Card pad={false}><Row title={m("m.notifications")} last right={<Toggle on={state === "on"} label={m("m.notifications")} disabled={busy} onPress={flip} />} /></Card>}
      <Card pad={false}>{KINDS.map((k, i) => <Row key={k} title={m(`m.kind.${k}` as "m.kind.paid")} last={i === KINDS.length - 1} right={<Toggle on={!off.includes(k)} label={m(`m.kind.${k}` as "m.kind.paid")} onPress={() => choose(k)} />} />)}</Card>
    </Screen>
  );
}
