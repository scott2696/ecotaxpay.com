import { useState } from "react";
import { router } from "expo-router";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { registerPush, pushState } from "~/lib/push";
import { useSession } from "~/lib/session";
import { Btn, buzz, Card, Muted, Note, Password, Screen, useErrorText, useToast } from "~/ui";

export default function ChangePassword() {
  const { t } = useI18n();
  const { replace } = useSession();
  const toast = useToast();
  const errorText = useErrorText();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    if (next.length < 8) return setError(t("err.password"));
    if (next !== again) return setError(t("reset.mismatch"));
    setBusy(true);
    setError("");
    try {
      const { token } = await api<{ token: string }>("/api/mobile/v1/account", { method: "POST", body: { action: "password", current, password: next } });
      await replace(token);
      // The server forgot every phone; this one is still logged in, so its notifications go back on.
      if ((await pushState()) === "on") void registerPush(false).catch(() => undefined);
      buzz("good");
      toast(t("account.notice.passwordChanged"));
      router.back();
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="save" label={t("account.changePassword")} busy={busy} disabled={!current || !next || !again} onPress={save} /></>}>
      <Muted>{t("account.passwordHint")}</Muted>
      <Card style={{ gap: 14 }}>
        <Password label={t("account.currentPassword")} value={current} onChange={setCurrent} autoComplete="current-password" textContentType="password" />
        <Password label={t("reset.new")} value={next} onChange={setNext} autoComplete="new-password" textContentType="newPassword" />
        <Password label={t("reset.confirm")} value={again} onChange={setAgain} autoComplete="new-password" textContentType="newPassword" />
      </Card>
    </Screen>
  );
}
