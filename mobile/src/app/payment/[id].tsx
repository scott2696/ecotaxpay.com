import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { View } from "react-native";
import { minorToCents } from "@/lib/currencies";
import { describeLine } from "@/lib/format";
import { capFirst, quoteTitle } from "@/lib/quick";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { openFile } from "~/lib/files";
import { refreshAll, useApi } from "~/lib/query";
import { useMe } from "~/lib/session";
import type { PaymentDetail } from "~/lib/types";
import { useMethodName, useStatus } from "~/parts/PaymentRow";
import { Btn, buzz, Card, Confirm, Divider, Fact, Input, Loaded, Note, Pill, Row, Screen, Sheet, Txt, useErrorText, useTitle, useToast } from "~/ui";
import { C } from "~/ui/theme";

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const query = useApi<PaymentDetail>(["payment", id], `/api/mobile/v1/payments/${encodeURIComponent(id)}`);
  useTitle(query.data ? query.data.reference : t("dash.guestsPayments"));
  if (query.data) return <Payment p={query.data} refresh={query.refetch} refreshing={query.isFetching} stale={!!query.error} />;
  return <Screen><Loaded query={query}>{() => null}</Loaded></Screen>;
}

type Ask = "" | "confirm" | "refund" | "remove" | "resend" | "remind";
function Payment({ p, refresh, refreshing, stale }: { p: PaymentDetail; refresh: () => unknown; refreshing: boolean; stale: boolean }) {
  const { t, m, money, day } = useI18n();
  const me = useMe();
  const status = useStatus()(p);
  const methodName = useMethodName();
  const errorText = useErrorText();
  const toast = useToast();
  const [ask, setAsk] = useState<Ask>("");
  const [reason, setReason] = useState("");
  const [email, setEmail] = useState(p.guestEmail);
  const close = () => setAsk("");
  const q = p.quote;
  const total = money(q.totalCents, q.currency);
  const paid = p.group === "paid";
  const pending = p.status === "pending";
  const link = `${me.site.url}/p/${p.id}`;
  const enc = encodeURIComponent;

  const act = async (body: object) => {
    try {
      const res = await api<{ email?: string }>(`/api/mobile/v1/payments/${enc(p.id)}`, { method: "POST", body });
      return res;
    } finally {
      void refreshAll(); // also after a failure: someone may have confirmed it on the website
    }
  };
  const file = async (path: string, name: string, type: string) => {
    try {
      await openFile(path, name, type);
    } catch (e) {
      toast(errorText(e), "bad");
    }
  };
  const copy = async (text: string) => { await Clipboard.setStringAsync(text); buzz("good"); toast(t("common.copied")); };
  const whatsapp = (text: string) => Linking.openURL(`https://wa.me/${(p.guestPhone ?? "").replace(/\D/g, "")}?text=${enc(text)}`);

  return (
    <Screen
      refresh={refresh} refreshing={refreshing}
      footer={
        pending ? (
          <>
            <Btn full kind={p.group === "confirm" ? "primary" : "secondary"} icon="check" label={t(p.reportedPaidAt ? "dash.confirmReceived" : "dash.markCash")} onPress={() => setAsk("confirm")} testID="confirm" disabled={stale} />
            {p.group === "waiting" && <Btn full icon="mail" label={t("remind.button")} onPress={() => setAsk("remind")} />}
          </>
        ) : undefined
      }
    >
      {stale && <Note tone="warn" onPress={() => void refresh()}>{m("m.noConnection")}</Note>}
      <Card style={{ alignItems: "center", gap: 9, paddingVertical: 24 }}>
        <View><Pill label={status.label} tone={status.tone} /></View>
        <Txt size="hero" weight="semi" num adjustsFontSizeToFit numberOfLines={1}>{total}</Txt>
        <Txt weight="medium" center>{p.guestName || p.guestEmail || t("receipt.guest")}</Txt>
        <Txt size="small" color={C.muted} center>{q.manual ? capFirst(quoteTitle(q, t)) : [p.propertyName, q.regionName.split(" (")[0]].filter(Boolean).join(" · ")}</Txt>
      </Card>

      {p.amountMismatch && pending && <Note tone="warn">{t("hook.mismatch", { amount: money(minorToCents(p.amountMismatch.paidMinor, p.amountMismatch.currency), p.amountMismatch.currency) })}</Note>}
      {p.group === "confirm" && <Note tone="info">{t("dash.confirmSends")}</Note>}
      {paid && (p.emailFailedAt ? <Note tone="warn" onPress={() => setAsk("resend")}>{t("resend.notSent")}</Note>
        : p.emailSentAt ? <Note tone="good">{t(p.hasGuide ? "resend.guideSentTo" : "resend.receiptSentTo", { email: p.emailSentTo ?? p.guestEmail, date: day(p.emailSentAt) })}</Note>
        : !p.guestEmail ? <Note tone="warn" onPress={() => setAsk("resend")}>{t("resend.noEmail")}</Note> : null)}

      {(p.proofs.length > 0 || p.paidVia) && (
        <Card pad={false}>
          <View style={{ paddingHorizontal: 18, paddingVertical: 8 }}>
            {!!p.paidVia && <Fact label={t("nav.methods")}>{methodName(p.paidVia)}</Fact>}
            {!!p.paidTo && <Txt size="small" weight="medium" style={{ paddingVertical: 8 }} testID="paid-to">{t("dash.paidTo", { to: p.paidTo })}</Txt>}
          </View>
          {p.proofs.map((d, i) => <Row key={d.id} icon="paperclip" title={t("dash.proof")} sub={d.fileName} last={i === p.proofs.length - 1} onPress={() => file(`/api/host/documents/${p.id}/${d.id}`, d.fileName, d.mimeType)} />)}
        </Card>
      )}

      <Card>
        <Fact label={t("pay.reference")}>{p.reference}</Fact>
        {!q.manual && (
          <>
            <Fact label={t("form.checkIn")}>{day(q.checkIn, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</Fact>
            <Fact label={t("form.checkOut")}>{`${day(q.checkOut, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}\n${t.plural("line.nights", q.nights)}`}</Fact>
            <Fact label={t("receipt.guests")}>{p.guestsToConfirm ? t("dash.guestsToConfirm") : t("dash.guestsTaxable", { total: q.adults + q.childAges.length, taxable: q.taxableGuests })}</Fact>
          </>
        )}
        {!!p.guestEmail && <Fact label={t("common.email")}>{p.guestEmail}</Fact>}
        {!!p.guestPhone && <Fact label="WhatsApp">{`+${p.guestPhone}`}</Fact>}
        {!!p.bookingRef && <Fact label={t("form.bookingRef")}>{p.bookingRef}</Fact>}
        {!!p.receiptNumber && <Fact label={t("dash.receipt")}>{t("receipt.no", { number: p.receiptNumber })}</Fact>}
        {!!p.creditNoteNumber && <Fact label={t("dash.creditNote")}>{p.creditNoteNumber}</Fact>}
        {!!p.refundReason && <Fact label={capFirst(t("status.refunded"))}>{p.refundReason}</Fact>}
        <Divider />
        <View style={{ paddingTop: 8 }}>
          {q.lines.map((l, i) => <Fact key={i} label={describeLine(l, q.currency, t)}>{money(l.amountCents, q.currency)}</Fact>)}
          {q.feeCents > 0 && <Fact label={t("common.serviceFee")}>{money(q.feeCents, q.currency)}</Fact>}
          <Fact label={t("dash.col.total")}>{total}</Fact>
        </View>
      </Card>

      {p.documents.length > 0 && (
        <Card pad={false}>{p.documents.map((d, i) => <Row key={d.id} icon="file" title={d.fileName} sub={t("docs.title")} last={i === p.documents.length - 1} onPress={() => file(`/api/host/documents/${p.id}/${d.id}`, d.fileName, d.mimeType)} />)}</Card>
      )}

      <Card pad={false}>
        {pending && <Row icon="external" title={m("m.guestPage")} onPress={() => WebBrowser.openBrowserAsync(link)} />}
        {pending && <Row icon="copy" title={t("common.copyLink")} onPress={() => copy(link)} />}
        {p.group === "waiting" && <Row icon="edit" title={t("edit.button")} onPress={() => router.push({ pathname: "/new", params: { edit: p.id } })} />}
        {(paid || p.status === "refunded") && <Row icon="receipt" title={t("dash.receipt")} onPress={() => file(`/api/receipt/${p.id}`, `${p.receiptNumber ?? p.reference}.pdf`, "application/pdf")} />}
        {!!p.creditNoteNumber && <Row icon="file" title={t("dash.creditNote")} onPress={() => file(`/api/credit-note/${p.id}`, `${p.creditNoteNumber}.pdf`, "application/pdf")} />}
        {paid && <Row icon="mail" title={t(p.hasGuide ? (p.emailSentAt ? "resend.guideAgain" : "resend.guide") : p.emailSentAt ? "resend.receiptAgain" : "resend.receipt")} onPress={() => { setEmail(p.emailSentTo ?? p.guestEmail); setAsk("resend"); }} />}
        {paid && <Row icon="undo" title={t("dash.refund")} onPress={() => setAsk("refund")} />}
        <Row icon="trash" title={t("dash.remove")} danger last onPress={() => setAsk("remove")} />
      </Card>

      <Confirm open={ask === "confirm"} onClose={close} title={t("dash.checkBankTitle", { amount: total, name: p.guestName || p.guestEmail || "—" })} text={t("dash.checkBankText", { ref: p.reference })} yes={t("dash.checkBankYes")} onYes={() => act({ action: "confirm" })}>
        {!!p.paidTo && <Txt weight="medium">{t("dash.paidTo", { to: p.paidTo })}</Txt>}
        <Txt size="small" color={C.muted}>{t("dash.confirmSends")}</Txt>
      </Confirm>
      <Confirm open={ask === "refund"} onClose={close} title={t("dash.refund")} text={t("dash.refundText")} yes={t("dash.refundYes")} danger onYes={() => act({ action: "refund", reason })}>
        <Input value={reason} onChangeText={setReason} placeholder={t("dash.refundReasonPh")} accessibilityLabel={t("dash.refundReasonPh")} maxLength={200} />
      </Confirm>
      <Confirm open={ask === "remove"} onClose={close} title={t("dash.remove")} text={t(pending ? "dash.removeConfirmPending" : "dash.removeConfirmPaid")} yes={t("dash.removeYes")} danger onYes={async () => { await act({ action: "remove" }); router.back(); }} />
      <Confirm open={ask === "resend"} onClose={close} title={t(p.hasGuide ? "resend.title" : "resend.titleReceipt")} yes={t("resend.send")} onYes={async () => { const r = await act({ action: "resend", email }); toast(t("resend.done", { email: r.email ?? email })); }}>
        <Input label={t("resend.email")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Btn full kind="secondary" label={t("resend.whatsapp")} onPress={() => whatsapp(`${p.resendText} ${link}`)} />
        <Btn full kind="secondary" icon="copy" label={t("common.copyLink")} onPress={() => copy(link)} />
      </Confirm>
      <Sheet open={ask === "remind"} onClose={close} title={t("remind.button")}>
        <Txt size="small" color={C.muted}>{p.remindText}{"\n"}{link}</Txt>
        <Btn full label={t("remind.whatsapp")} onPress={() => whatsapp(`${p.remindText}\n${link}`)} />
        <Btn full kind="secondary" icon="mail" label={t("remind.email")} onPress={() => Linking.openURL(`mailto:${enc(p.guestEmail)}?subject=${enc(p.remindSubject)}&body=${enc(`${p.remindText}\n${link}`)}`)} />
        <Btn full kind="secondary" icon="copy" label={t("remind.copy")} onPress={() => copy(`${p.remindText}\n${link}`)} />
      </Sheet>
    </Screen>
  );
}
