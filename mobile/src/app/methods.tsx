import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { BRAND_NAMES, CARD_BRANDS } from "@/lib/cardBrands";
import { METHOD_ORDER, PHONE_APPS } from "@/lib/payMethods";
import { useI18n } from "~/i18n";
import { api, ApiError } from "~/lib/api";
import { refreshAll, useApi } from "~/lib/query";
import { useMe } from "~/lib/session";
import type { Methods, PaymentMethods } from "~/lib/types";
import { MethodLogo } from "~/parts/MethodLogo";
import { useMethodName } from "~/parts/PaymentRow";
import { Btn, buzz, Card, Check, Head, Input, Loaded, Muted, Note, Pill, Screen, Seg, tap, Toggle, Txt, useErrorText, useToast } from "~/ui";

type Fields = Record<string, string>;
const on = (v: unknown) => (v ? "on" : "");
/** The same field names as the website's form, so both are checked by the same code on the server. */
function toFields(m: PaymentMethods): Fields {
  const brands = m.card?.brands ?? ["visa", "mastercard", "applepay", "googlepay"];
  return {
    cardOn: on(m.card), cardProvider: m.card?.provider ?? "", cardUrl: m.card?.url ?? "", ...Object.fromEntries(CARD_BRANDS.map((b) => [`card_${b}`, on((brands as string[]).includes(b))])),
    bankOn: on(m.bank), bankType: m.bank?.accountType ?? "iban", holder: m.bank?.holder ?? "", holderAddress: m.bank?.holderAddress ?? "", iban: m.bank?.iban ?? "", sortCode: m.bank?.sortCode ?? "",
    routingNumber: m.bank?.routingNumber ?? "", accountNumber: m.bank?.accountNumber ?? "", bic: m.bank?.bic ?? "", bankName: m.bank?.bankName ?? "", bankAddress: m.bank?.bankAddress ?? "",
    revolutOn: on(m.revolut), revolut: m.revolut ? `@${m.revolut}` : "", paypalOn: on(m.paypal), paypal: m.paypal ? `paypal.me/${m.paypal}` : "", wiseOn: on(m.wise), wise: m.wise ?? "",
    ...Object.fromEntries(PHONE_APPS.flatMap((a) => [[`${a}On`, on(m[a])], [a, m[a] ?? ""]])),
    linkOn: on(m.link), linkLabel: m.link?.label ?? "", linkUrl: m.link?.url ?? "", note: m.note ?? "",
  };
}

export default function MethodsScreen() {
  const query = useApi<Methods>(["methods"], "/api/mobile/v1/methods", { staleTime: 0 });
  if (!query.data) return <Screen><Loaded query={query}>{() => null}</Loaded></Screen>;
  return <Form data={query.data} />;
}
function Form({ data }: { data: Methods }) {
  const { t, m, day } = useI18n();
  const me = useMe();
  const toast = useToast();
  const errorText = useErrorText();
  const methodName = useMethodName();
  const [f, setF] = useState(() => toFields(data.methods));
  const [open, setOpen] = useState("");
  const [bad, setBad] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(() => JSON.stringify(toFields(data.methods)));
  const dirty = JSON.stringify(f) !== saved;
  const set = (k: string, v: string) => { setF({ ...f, [k]: v }); setBad(bad.filter((x) => x !== k)); };

  async function save() {
    setBusy(true);
    setError("");
    try {
      const sent = JSON.stringify(f);
      await api("/api/mobile/v1/methods", { method: "PUT", body: { fields: f } });
      setSaved(sent);
      setBad([]);
      setOpen("");
      buzz("good");
      toast(t("methods.saved"));
      void refreshAll();
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      if (e instanceof ApiError && e.bad.length) {
        setBad(e.bad);
        const first = METHOD_ORDER.find((id) => FIELDS[id]?.some((x) => e.bad.includes(x)));
        if (first) setOpen(first);
      }
    }
    setBusy(false);
  }
  const text = (k: string, label: string, placeholder?: string, kind?: "url" | "phone" | "code") => (
    <Input key={k} label={label} value={f[k]} onChangeText={(v) => set(k, v)} placeholder={placeholder} error={bad.includes(k)} testID={`f-${k}`} autoCorrect={false}
      autoCapitalize={kind === "url" ? "none" : kind === "code" ? "characters" : "words"} keyboardType={kind === "url" ? "url" : kind === "phone" ? "phone-pad" : "default"} />
  );
  const fields = (id: string) => {
    switch (id) {
      case "card": return <><Muted>{t("methods.cardHint")}</Muted>{text("cardProvider", t("methods.cardProvider"), "SumUp, Square, Viva Wallet…")}{text("cardUrl", t("methods.linkUrl"), "https://pay.sumup.com/…", "url")}<Txt size="small" weight="medium">{t("methods.brands")}</Txt>{CARD_BRANDS.map((b) => <Check key={b} label={BRAND_NAMES[b]} on={!!f[`card_${b}`]} onPress={() => set(`card_${b}`, f[`card_${b}`] ? "" : "on")} />)}</>;
      case "bank": return (
        <>
          <Muted>{t("methods.bankHint")}</Muted>
          {text("holder", t("methods.holder"))}{text("holderAddress", t("methods.holderAddress"), t("methods.townCountryPh"))}
          <Txt size="small" weight="medium">{t("methods.accountType")}</Txt>
          <Seg value={f.bankType} onChange={(v) => set("bankType", v)} options={[{ value: "iban", label: t("methods.type.iban") }, { value: "uk", label: t("methods.type.uk") }, { value: "us", label: t("methods.type.us") }]} />
          {f.bankType === "iban" && text("iban", "IBAN", "MT84 MALT 0110 0001 2345…", "code")}
          {f.bankType === "uk" && text("sortCode", t("methods.sortCode"), "12-34-56", "code")}
          {f.bankType === "us" && text("routingNumber", t("methods.routing"), "021000021", "code")}
          {f.bankType !== "iban" && text("accountNumber", t("methods.accountNumber"), "12345678", "code")}
          {text("bic", "BIC / SWIFT", "VALLMTMT", "code")}{text("bankName", t("methods.bankName"), "Bank of Valletta")}{text("bankAddress", t("methods.bankAddress"), t("methods.bankAddressPh"))}
        </>
      );
      case "revolut": return text("revolut", t("methods.revtag"), "@yourname", "url");
      case "paypal": return text("paypal", t("methods.paypalMe"), "paypal.me/yourname", "url");
      case "wise": return text("wise", t("methods.wiseLink"), "https://wise.com/pay/me/yourname", "url");
      case "link": return <>{text("linkLabel", t("methods.linkLabel"), "SumUp, Satispay…")}{text("linkUrl", t("methods.linkUrl"), "https://…", "url")}</>;
      case "wero": return text("wero", t("methods.phoneOrEmail"), "+356 7900 0000", "url");
      default: return text(id, t("methods.phone"), "+34 612 345 678", "phone");
    }
  };
  return (
    <Screen footer={dirty || busy || error ? <>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="save" label={t("methods.save")} busy={busy} disabled={!dirty} onPress={save} /></> : undefined}>
      <Muted>{t("methods.intro")}</Muted>
      {METHOD_ORDER.map((id) => {
        const active = !!f[`${id}On`];
        const shown = active && open === id;
        return (
          <Card key={id} pad={false}>
            <View style={{ flexDirection: "row", alignItems: "center", paddingRight: 14 }}>
              <Pressable onPress={() => { tap(); if (!active) set(`${id}On`, "on"); setOpen(shown ? "" : id); }} accessibilityRole="button" accessibilityLabel={methodName(id)} aria-expanded={shown} testID={`method-${id}`} style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", gap: 12, padding: 14, opacity: pressed ? 0.7 : 1 })}>
                <MethodLogo id={id} />
                <Txt weight="medium" style={{ flex: 1 }}>{methodName(id)}</Txt>
              </Pressable>
              <Toggle on={active} label={methodName(id)} onPress={() => { set(`${id}On`, active ? "" : "on"); setOpen(active ? "" : id); }} />
            </View>
            {shown && <View style={{ padding: 16, paddingTop: 4, gap: 13 }}>{fields(id)}</View>}
          </Card>
        );
      })}
      <Input label={t("methods.note")} optional value={f.note} onChangeText={(v) => set("note", v)} multiline maxLength={500} placeholder={t("methods.notePlaceholder")} />
      <Note>{t("methods.howItWorks")}</Note>
      <Head title={t("hook.title")} />
      <Card style={{ gap: 12 }}>
        <Pill tone={data.stripe ? "good" : "neutral"} label={t(data.stripe ? "hook.on" : "hook.off")} />
        <Muted>{t("hook.sub")}</Muted>
        {data.stripe && <Txt size="small">{data.stripe.lastEventAt ? t("hook.lastEvent", { date: day(data.stripe.lastEventAt), result: data.stripe.lastResult ?? "" }) : t("hook.waiting")}</Txt>}
        <Muted>{m("m.stripeWeb")}</Muted>
        <Btn small kind="secondary" icon="external" label={m("m.openWebsite")} onPress={() => WebBrowser.openBrowserAsync(`${me.site.url}/host/payment-methods#auto-confirm`)} />
      </Card>
    </Screen>
  );
}
const FIELDS: Record<string, string[]> = {
  card: ["cardUrl"], bank: ["holder", "holderAddress", "iban", "sortCode", "routingNumber", "accountNumber", "bic", "bankName", "bankAddress"], link: ["linkUrl"],
  ...Object.fromEntries(["revolut", "paypal", "wise", ...PHONE_APPS].map((x) => [x, [x]])),
};
