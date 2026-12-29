import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useI18n } from "~/i18n";
import { useSession } from "~/lib/session";
import { LanguageButton } from "~/parts/LanguageButton";
import { Btn, buzz, Input, LinkText, Logo, Muted, Note, Password, Screen, Txt, useErrorText } from "~/ui";

export default function Login() {
  const { t, m } = useI18n();
  const { signIn, expired } = useSession();
  const errorText = useErrorText();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go() {
    if (busy) return;
    if (!email.trim() || !password) return setError(t("err.wrongLogin"));
    setBusy(true);
    setError("");
    try {
      await signIn(email.trim(), password);
      buzz("good");
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <Screen tab>
      <View style={{ alignItems: "flex-end" }}><LanguageButton /></View>
      <View style={{ alignItems: "center", gap: 12, paddingTop: 36, paddingBottom: 18 }}>
        <Logo size={72} />
        <Txt size="title" weight="semi" center accessibilityRole="header">EcoTaxPay</Txt>
        <Muted center>{t("auth.loginSub")} {m("m.loginSub")}</Muted>
      </View>
      {expired && !error && <Note tone="warn">{m("m.sessionEnded")}</Note>}
      {!!error && <Note tone="bad">{error}</Note>}
      <Input label={t("common.email")} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="username" returnKeyType="next" />
      <Password label={t("auth.password")} value={password} onChange={setPassword} autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={go} />
      <Btn label={t("auth.login")} busy={busy} onPress={go} full />
      <LinkText label={t("auth.forgot")} onPress={() => router.push({ pathname: "/forgot", params: { email: email.trim() } })} />
    </Screen>
  );
}
