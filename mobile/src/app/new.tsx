import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import type { Quote } from "@/lib/calc";
import { currencyDecimals } from "@/lib/currencies";
import { describeLine, guestNotes, regionNote } from "@/lib/format";
import { capFirst, QUICK_MIN_CENTS } from "@/lib/quick";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { addDays, isDate, nightsBetween, today } from "~/lib/dates";
import { refreshAll, useApi } from "~/lib/query";
import { useMe } from "~/lib/session";
import type { PaymentDetail, PropertyList } from "~/lib/types";
import { CurrencyPick, currencySign } from "~/parts/CurrencyPick";
import { SendPanel } from "~/parts/SendPanel";
import { StayPicker } from "~/parts/StayPicker";
import { Btn, buzz, Card, Divider, Empty, Input, Loaded, Muted, Note, Screen, Seg, Select, Skeleton, Stepper, Txt, useErrorText, useTitle } from "~/ui";
import { C } from "~/ui/theme";

type Params = { quick?: string; edit?: string; property?: string; checkin?: string; checkout?: string; ref?: string; name?: string };
type Sent = { url: string; amount: string; taxName: string; checkIn: string; checkOut: string; propertyName: string; guestName: string; email?: string; phone?: string; quick?: boolean };
const KEY = { property: "etp:lastProperty", currency: "etp:quickCurrency" };

/** A new payment link: worked out from the stay, or a quick link for an amount. `edit` corrects an unpaid one. */
export default function NewLink() {
  const sp = useLocalSearchParams<Params>();
  const { t } = useI18n();
  const me = useMe();
  useTitle(t(sp.edit ? "edit.title" : "dash.newLink"));
  const [quick, setQuick] = useState(sp.quick === "1");
  const [sent, setSent] = useState<Sent | null>(null);
  const [round, setRound] = useState(0);
  const properties = useApi<PropertyList>(["properties"], "/api/mobile/v1/properties");
  const editing = useApi<PaymentDetail>(["payment", sp.edit], `/api/mobile/v1/payments/${sp.edit}`, { enabled: !!sp.edit });

  function done(s: Sent) {
    buzz("good");
    setSent(s);
    void refreshAll();
  }
  if (sent)
    return (
      <Screen footer={<><Btn full label={t("common.close")} onPress={() => router.dismiss()} />{!sp.edit && <Btn full kind="quiet" icon="plus" label={t("form.another")} onPress={() => { setSent(null); setRound(round + 1); }} />}</>}>
        <SendPanel {...sent} updated={!!sp.edit} />
      </Screen>
    );
  if (!me.hasMethods)
    return <Screen><Empty icon="wallet" text={t("err.methodsFirst")}><Btn icon="plus" label={t("methods.add")} onPress={() => { router.dismiss(); router.push("/methods"); }} /></Empty></Screen>;
  if (sp.edit)
    return editing.data ? (
      editing.data.group !== "waiting" ? <Screen><Note tone="warn">{t("edit.locked")}</Note></Screen>
        : editing.data.quote.manual ? <QuickForm key="edit" edit={editing.data} done={done} />
        : <Loaded query={properties}>{(d) => <StayForm key="edit" list={d} edit={editing.data} start={{}} done={done} />}</Loaded>
    ) : <Screen><Loaded query={editing}>{() => null}</Loaded></Screen>;

  const tabs = <Seg value={quick ? "quick" : "full"} onChange={(v) => setQuick(v === "quick")} options={[{ value: "full", label: t("quick.tab.full") }, { value: "quick", label: t("quick.tab.quick") }]} />;
  if (quick) return <QuickForm key={`q${round}`} head={tabs} done={done} />;
  if (!properties.data) return <Screen>{tabs}<Loaded query={properties}>{() => null}</Loaded></Screen>;
  if (!properties.data.properties.some((p) => p.info))
    return <Screen>{tabs}<Empty icon="building" text={t("form.addFirst")}><Btn icon="plus" label={t("props.add")} onPress={() => { router.dismiss(); router.push("/property/new"); }} /></Empty></Screen>;
  return <StayForm key={`s${round}`} head={tabs} list={properties.data} start={round ? {} : sp} done={done} />;
}

function StayForm({ list, edit, start, head, done }: { list: PropertyList; edit?: PaymentDetail; start: Params; head?: React.ReactNode; done: (s: Sent) => void }) {
  const { t, money } = useI18n();
  const me = useMe();
  const errorText = useErrorText();
  const properties = list.properties.filter((p) => p.info);
  const given = edit?.propertyId ?? start.property;
  const [propertyId, setPropertyId] = useState(properties.some((p) => p.id === given) ? given! : properties[0].id);
  const property = properties.find((p) => p.id === propertyId) ?? properties[0];
  const info = property.info!;
  const dates = isDate(start.checkin) && isDate(start.checkout) && start.checkout > start.checkin;
  const [from, setFrom] = useState(edit?.quote.checkIn ?? (dates ? start.checkin! : today()));
  const [to, setTo] = useState(edit?.quote.checkOut ?? (dates ? start.checkout! : addDays(today(), 7)));
  const [adults, setAdults] = useState(edit?.quote.adults ?? 2);
  const [ages, setAges] = useState<number[]>(edit?.quote.childAges ?? []);
  const [price, setPrice] = useState(edit?.nightlyPriceCents ? (edit.nightlyPriceCents / 100).toFixed(2) : "");
  const [guestName, setGuestName] = useState(edit?.guestName ?? start.name ?? "");
  const [guestEmail, setGuestEmail] = useState(edit?.guestEmail ?? "");
  const [guestPhone, setGuestPhone] = useState(edit?.guestPhone ? `+${edit.guestPhone}` : "");
  const [bookingRef, setBookingRef] = useState(edit?.bookingRef ?? start.ref ?? "");
  const [details, setDetails] = useState(!!(guestName || guestEmail || guestPhone || bookingRef));
  const [quote, setQuote] = useState<Quote | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Most hosts send links for the same place every time.
  useEffect(() => {
    if (given) return;
    void AsyncStorage.getItem(KEY.property).then((id) => id && properties.some((p) => p.id === id) && setPropertyId(id)).catch(() => undefined);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stay = useMemo(() => ({ propertyId, checkIn: from, nights: nightsBetween(from, to), adults, childAges: ages, nightlyPrice: price.replace(",", ".") }), [propertyId, from, to, adults, ages, price]);
  // The amount always comes from the server, so the app and the website can't disagree.
  useEffect(() => {
    const ctrl = new AbortController();
    setQuote(null); // an old amount must never sit next to new dates
    setProblem("");
    const timer = setTimeout(() => {
      api<Quote>("/api/host/quote", { method: "POST", body: stay, signal: ctrl.signal }).then(setQuote, (e) => { if (!ctrl.signal.aborted) setProblem(errorText(e)); });
    }, 250);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [stay, errorText]);

  async function create() {
    if (busy || !quote) return;
    setBusy(true);
    setError("");
    try {
      const res = await api<{ path: string }>("/api/host/requests", { method: edit ? "PATCH" : "POST", body: { ...stay, guestName, guestEmail, guestPhone, bookingRef, id: edit?.id } });
      void AsyncStorage.setItem(KEY.property, propertyId);
      done({ url: `${me.site.url}${res.path}`, amount: money(quote.totalCents, quote.currency), taxName: quote.taxName, checkIn: quote.checkIn, checkOut: quote.checkOut, propertyName: property.name, guestName, email: guestEmail.trim(), phone: guestPhone });
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  }

  const none = quote?.totalCents === 0;
  return (
    <Screen
      footer={
        <>
          {!!error && <Note tone="bad">{error}</Note>}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Muted style={{ flexShrink: 1 }}>{t("form.guestWillPay")}</Muted>
            {quote ? <Txt size="title" weight="semi" num testID="quote-total">{money(quote.totalCents, quote.currency)}</Txt> : <Muted style={{ flexShrink: 1, textAlign: "right" }}>{problem ? "–" : t("form.calculating")}</Muted>}
          </View>
          <Btn full testID="create" label={none ? t("form.noTax") : edit ? t("edit.save") : t("upcoming.createLink")} disabled={!quote || none} busy={busy} onPress={create} />
        </>
      }
    >
      {head}
      {edit && <Muted>{t("edit.sub")}</Muted>}
      <Card style={{ gap: 14 }}>
        <Select label={t("form.whichApartment")} value={property.id} options={properties.map((p) => ({ value: p.id, label: p.name, sub: p.info!.place, indent: !!p.roomOf }))} onChange={setPropertyId} disabled={properties.length < 2} hint={`${info.flag} ${info.place} · ${info.accLabel} · ${info.next && from >= info.next.from ? info.next.rate : info.rate}`} />
        <View style={{ gap: 7 }}>
          <Txt size="small" weight="medium">{t("form.stay")}</Txt>
          <StayPicker from={from} to={to} onChange={(a, b) => { setFrom(a); setTo(b); }} />
          <Muted>{t.plural("line.nights", stay.nights)}</Muted>
        </View>
        {info.basis === "percent" && <Input label={`${t("form.pricePerNight")} (${currencySign(info.currency)})`} hint={info.rate} value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="150.00" testID="price" />}
      </Card>
      <Card style={{ gap: 14 }}>
        <Stepper label={t("form.adults")} value={adults} min={1} max={20} onChange={setAdults} />
        <Divider />
        <Stepper label={t("form.children")} value={ages.length} min={0} max={10} onChange={(n) => setAges(n > ages.length ? [...ages, 8] : ages.slice(0, n))} />
        {ages.length > 0 && (
          <View style={{ gap: 10 }}>
            {ages.map((age, i) => <Select key={i} label={t("form.childAge", { n: i + 1 })} value={String(age)} options={Array.from({ length: 18 }, (_, a) => ({ value: String(a), label: t.plural("form.years", a) }))} onChange={(v) => setAges(ages.map((x, j) => (j === i ? Number(v) : x)))} />)}
            {!!info.minTaxableAge && <Muted>{t("explain.childrenFree", { age: info.minTaxableAge })}</Muted>}
          </View>
        )}
        <Note tone="warn">{`${t("form.checkGuestsTitle")} ${t("form.checkGuestsText")}`}</Note>
      </Card>
      <Card style={{ gap: 14 }}>
        {details ? (
          <>
            <Input label={t("form.guestName")} optional hint={t("form.guestNameHint")} value={guestName} onChangeText={setGuestName} maxLength={120} autoCapitalize="words" autoComplete="off" />
            <Input label={t("form.guestEmail")} optional hint={t("form.guestEmailHint")} value={guestEmail} onChangeText={setGuestEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="off" />
            <Input label={t("form.guestMobile")} optional hint={t("form.guestMobileHint")} value={guestPhone} onChangeText={setGuestPhone} keyboardType="phone-pad" placeholder="+356 …" autoComplete="off" />
            <Input label={t("form.bookingRef")} optional hint={t("form.bookingRefHint")} value={bookingRef} onChangeText={setBookingRef} maxLength={60} autoCapitalize="characters" autoCorrect={false} />
          </>
        ) : (
          <>
            <Muted>{t("form.guestOptional")}</Muted>
            <Btn small kind="secondary" icon="user" label={`${t("receipt.guest")} ${t("common.optional")}`} onPress={() => setDetails(true)} />
          </>
        )}
      </Card>
      <Card style={{ gap: 10 }}>
        <Txt weight="semi" accessibilityRole="header">{t("form.guestWillPay")}</Txt>
        {quote ? (
          <>
            {quote.lines.map((l, i) => <Line key={i} label={describeLine(l, quote.currency, t)} value={money(l.amountCents, quote.currency)} />)}
            {quote.feeCents > 0 && <Line label={t("common.serviceFee")} value={money(quote.feeCents, quote.currency)} />}
            <Divider />
            <Line label={t("dash.col.total")} value={money(quote.totalCents, quote.currency)} strong />
            {quote.hostNotes.length > 0 && <Note tone="warn">{`${t("form.noteForYou")} ${regionNote(quote.regionId, quote.hostNotes.join(" "), t)}`}</Note>}
            {guestNotes(quote, t).map((n) => <Muted key={n}>• {n}</Muted>)}
          </>
        ) : problem ? <Note tone="warn">{problem}</Note> : <Skeleton h={48} />}
      </Card>
    </Screen>
  );
}
function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 14 }}>
      <Txt size="small" color={strong ? C.ink : C.muted} weight={strong ? "semi" : "regular"} style={{ flex: 1 }}>{label}</Txt>
      <Txt size="small" num weight={strong ? "semi" : "medium"}>{value}</Txt>
    </View>
  );
}

function QuickForm({ edit, head, done }: { edit?: PaymentDetail; head?: React.ReactNode; done: (s: Sent) => void }) {
  const { t, money } = useI18n();
  const me = useMe();
  const errorText = useErrorText();
  const [amount, setAmount] = useState(edit ? (edit.quote.totalCents / 100).toFixed(2) : "");
  const [currency, setCurrency] = useState(edit?.quote.currency ?? "EUR");
  const [description, setDescription] = useState(edit?.quote.taxName ?? "");
  const [guestName, setGuestName] = useState(edit?.guestName ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!edit) void AsyncStorage.getItem(KEY.currency).then((c) => c && setCurrency(c)).catch(() => undefined);
  }, [edit]);
  const cents = Math.round(Number(amount.trim().replace(",", ".")) * 100);
  const valid = !!amount.trim() && Number.isFinite(cents) && cents >= QUICK_MIN_CENTS;

  async function create() {
    if (busy || !valid) return;
    setBusy(true);
    setError("");
    try {
      const res = await api<{ path: string }>("/api/host/requests", { method: edit ? "PATCH" : "POST", body: { quick: true, amount: amount.trim(), currency, description, guestName, id: edit?.id } });
      void AsyncStorage.setItem(KEY.currency, currency);
      done({ url: `${me.site.url}${res.path}`, amount: money(cents, currency), taxName: description.trim(), checkIn: "", checkOut: "", propertyName: "", guestName, quick: true });
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="create" disabled={!valid} busy={busy} onPress={create} label={!valid ? t("quick.createEmpty") : edit ? t("edit.save") : t("quick.create", { amount: money(cents, currency) })} /></>}>
      {head}
      <Muted>{t(edit ? "edit.sub" : "quick.intro")}</Muted>
      <Card style={{ gap: 14 }}>
        <Input label={`${t("quick.amount")} (${currencySign(currency)})`} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={currencyDecimals(currency) ? "18.00" : "1800"} style={{ fontSize: 24 }} testID="amount" />
        <CurrencyPick value={currency} onChange={setCurrency} />
        <Input label={t("quick.description")} hint={t("quick.descriptionHint")} value={description} onChangeText={setDescription} maxLength={80} placeholder={capFirst(t("quick.defaultTax"))} />
        <Input label={t("quick.guestName")} value={guestName} onChangeText={setGuestName} maxLength={120} autoCapitalize="words" />
      </Card>
    </Screen>
  );
}
