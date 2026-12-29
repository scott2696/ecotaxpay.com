import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { Btn, Input, Muted, Note, Screen, useErrorText } from "~/ui";

export default function Forgot() {
  const { t } = useI18n();
  const errorText = useErrorText();
  const [email, setEmail] = useState(useLocalSearchParams<{ email?: string }>().email ?? "");
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [error, setError] = useState("");
  async function send() {
    setState("busy");
    setError("");
    try {
      await api("/api/auth/forgot", { method: "POST", body: { email } });
      setState("sent");
    } catch (e) {
      setError(errorText(e));
      setState("");
    }
  }
  return (
    <Screen>
      <Muted>{t("forgot.sub")}</Muted>
      {!!error && <Note tone="bad">{error}</Note>}
      <Input label={t("common.email")} value={email} onChangeText={(v) => { setEmail(v); setState(""); }} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" onSubmitEditing={send} />
      {state === "sent" ? <Note tone="good">{t("forgot.sent", { email: email.trim() })}</Note> : <Btn label={t("forgot.send")} busy={state === "busy"} onPress={send} full />}
    </Screen>
  );
}
