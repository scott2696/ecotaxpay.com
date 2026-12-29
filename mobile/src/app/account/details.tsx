import { useState } from "react";
import { router } from "expo-router";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { refreshAll } from "~/lib/query";
import { useMe } from "~/lib/session";
import { Btn, buzz, Card, Input, Muted, Note, Screen, useErrorText, useToast } from "~/ui";

export default function Details() {
  const { t, m } = useI18n();
  const { host } = useMe();
  const toast = useToast();
  const errorText = useErrorText();
  const [f, setF] = useState({ name: host.name, businessName: host.businessName ?? "", taxId: host.taxId ?? "", guestContact: host.guestContact ?? "", guestPolicy: host.guestPolicy ?? "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  async function save() {
    if (!f.name.trim()) return setError(t("err.name"));
    setBusy(true);
    setError("");
    try {
      await api("/api/mobile/v1/account", { method: "PATCH", body: f });
      void refreshAll();
      buzz("good");
      toast(m("m.saved"));
      router.back();
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="save" label={t("account.save")} busy={busy} onPress={save} /></>}>
      <Muted>{t("account.detailsHint")}</Muted>
      <Card style={{ gap: 14 }}>
        <Input label={t("auth.name")} value={f.name} onChangeText={set("name")} maxLength={120} autoCapitalize="words" autoComplete="name" />
        <Input label={t("common.email")} value={host.email} editable={false} style={{ opacity: 0.6 }} />
        <Input label={t("account.business")} value={f.businessName} onChangeText={set("businessName")} maxLength={120} testID="business" />
        <Input label={t("account.taxId")} value={f.taxId} onChangeText={set("taxId")} maxLength={60} autoCapitalize="characters" autoCorrect={false} />
        <Input label={t("account.guestContact")} hint={t("account.guestContactHint")} value={f.guestContact} onChangeText={set("guestContact")} maxLength={120} autoCapitalize="none" />
        <Input label={t("account.guestPolicy")} hint={t("account.guestPolicyHint")} value={f.guestPolicy} onChangeText={set("guestPolicy")} multiline maxLength={600} placeholder={t("account.guestPolicyPh")} />
      </Card>
    </Screen>
  );
}
