import { getLocales } from "expo-localization";
import { router, Stack, useLocalSearchParams, useNavigation, usePreventRemove } from "expo-router";
import { useRef, useState } from "react";
import { View } from "react-native";
import type { MessageKey } from "@/i18n/messages/en";
import { DEFAULT_DOCUMENTS_REQUEST, DOCUMENT_OPTIONS, documentLabels, documentsInstruction, whoLabel, type DocumentsFor, type DocumentsRequest } from "@/lib/documents";
import { capSummary, rateSummary } from "@/lib/explain";
import { GUIDE_NOTES } from "@/lib/guideLimits";
import { MAX_EXTRA_LICENCES, type ExtraLicence } from "@/lib/licences";
import type { DocumentsSetting, Guide, GuideTextField } from "@/lib/store";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { today } from "~/lib/dates";
import { refreshAll, useApi } from "~/lib/query";
import type { PropertyList, PropertyView, Rates } from "~/lib/types";
import { CustomTaxFields, forServer, toForm } from "~/parts/CustomTax";
import { Btn, buzz, Card, Check, Confirm, Head, Input, LinkText, Loaded, Muted, Note, Row, Screen, Select, Sheet, Txt, useErrorText, useTitle, useToast } from "~/ui";

const GUIDE: { key: GuideTextField; long?: boolean; ph?: string }[] = [
  { key: "address" }, { key: "mapsUrl", ph: "https://maps.app.goo.gl/…" }, { key: "checkInTime", ph: "15:00" }, { key: "checkOutTime", ph: "10:00" },
  { key: "directions", long: true }, { key: "access", long: true }, { key: "wifiName", ph: "Seaview_5G" }, { key: "wifiPassword", ph: "••••••••" },
  { key: "houseRules", long: true }, { key: "contact" }, { key: "other", long: true },
];
/** Countries whose registration number has its own hint ("pf.licenceHint.<code>"), as on the website. */
const LICENCE_HINTS = ["MT", "IT", "ES", "PT", "GR", "AT", "HR", "CZ", "SI", "GB", "NL", "DE", "US"];

/** /property/new (?copy=id, ?room=id) or /property/<id>. */
export default function PropertyScreen() {
  const { id, copy, room } = useLocalSearchParams<{ id: string; copy?: string; room?: string }>();
  const { t } = useI18n();
  const list = useApi<PropertyList>(["properties"], "/api/mobile/v1/properties");
  const rates = useApi<Rates>(["rates"], "/api/mobile/v1/rates", { staleTime: 3_600_000 });
  const own = id === "new" ? undefined : list.data?.properties.find((p) => p.id === id);
  useTitle(own?.name ?? t("props.add"));
  if (!list.data) return <Screen><Loaded query={list}>{() => null}</Loaded></Screen>;
  if (!rates.data) return <Screen><Loaded query={rates}>{() => null}</Loaded></Screen>;
  if (id !== "new" && !own) return <Screen><Note tone="warn">{t("err.unknownApartment")}</Note></Screen>;
  return <Form key={id} property={own} template={list.data.properties.find((p) => p.id === (copy ?? room))} room={room} list={list.data} rates={rates.data} />;
}

function Form({ property, template, room, list, rates }: { property?: PropertyView; template?: PropertyView; room?: string; list: PropertyList; rates: Rates }) {
  const { t, m, day, locale } = useI18n();
  const k = (key: string, vars?: Record<string, string | number>) => t(key as MessageKey, vars);
  const errorText = useErrorText();
  const toast = useToast();
  const nav = useNavigation();
  const base = property ?? template;
  const countries = rates.countries;
  const placeOf = (regionId?: string) => countries.find((c) => c.regions.some((r) => r.id === regionId));
  const region0 = getLocales()[0]?.regionCode;
  // A new property starts where the host's others are, otherwise in the phone's own country.
  const home = placeOf(list.properties.find((p) => p.regionId !== "custom")?.regionId) ?? countries.find((c) => c.code === region0) ?? countries.find((c) => c.code === "MT") ?? countries[0];

  const [name, setName] = useState(property?.name ?? "");
  const [roomOf, setRoomOf] = useState(property?.roomOf ?? room ?? template?.roomOf ?? "");
  const [custom, setCustom] = useState(base?.regionId === "custom");
  const [customTax, setCustomTax] = useState(toForm(base?.customTax));
  const [countryCode, setCountryCode] = useState((placeOf(base?.regionId) ?? home).code);
  const country = countries.find((c) => c.code === countryCode)!;
  const [regionId, setRegionId] = useState(base?.regionId ?? "");
  const region = country.regions.find((r) => r.id === regionId) ?? country.regions[0];
  const [accId, setAccId] = useState(base?.accommodationTypeId ?? "");
  const acc = region.accommodationTypes.find((a) => a.id === accId) ?? region.accommodationTypes[0];
  // Licence numbers and calendars belong to one property, so they are never copied.
  const [licence, setLicence] = useState(property?.licenceNumber ?? "");
  const [extra, setExtra] = useState<ExtraLicence[]>(property?.extraLicences ?? []);
  const [documents, setDocuments] = useState<DocumentsSetting>(base?.documents ?? "off");
  const [request, setRequest] = useState<DocumentsRequest>(base?.documentsRequest ?? DEFAULT_DOCUMENTS_REQUEST);
  const [guide, setGuide] = useState<Guide>(base?.guide ?? {});
  const notes = guide.notes ?? [];
  const setNotes = (n: typeof notes) => setGuide({ ...guide, notes: n });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [leaving, setLeaving] = useState<(() => void) | null>(null);

  const body = {
    id: property?.id, name, roomOf: roomOf || undefined, licenceNumber: licence, extraLicences: extra,
    ...(custom ? { regionId: "custom", accommodationTypeId: "custom", customTax: forServer(customTax) } : { regionId: region.id, accommodationTypeId: acc.id }),
    documents, documentsRequest: request, guide,
  };
  // Leaving with unsaved changes asks first (back button, swipe and the Android back key).
  const [saved, setSaved] = useState(false);
  const [original] = useState(JSON.stringify(body));
  const dirty = !saved && JSON.stringify(body) !== original;
  const allowed = useRef(false);
  usePreventRemove(dirty, ({ data }) => {
    if (allowed.current) return nav.dispatch(data.action);
    setLeaving(() => () => { allowed.current = true; nav.dispatch(data.action); });
  });

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/host/properties", { method: "POST", body });
      allowed.current = true;
      setSaved(true);
      buzz("good");
      toast(m("m.saved"));
      void refreshAll();
      setTimeout(() => router.back(), 0);
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
      setBusy(false);
    }
  };

  const now = today();
  const next = acc.seasons?.map((x) => x.validFrom).filter((d): d is string => !!d && d > now).sort()[0];
  const cap = capSummary(region, acc, now, t);
  const nextCap = next && capSummary(region, acc, next, t);
  const hasRooms = !!property && list.properties.some((p) => p.roomOf === property.id);
  const parents = hasRooms ? [] : list.properties.filter((p) => !p.roomOf && p.id !== property?.id);
  const labels = documentLabels(request, t);
  const cap1 = (v: string) => v.charAt(0).toLocaleUpperCase(locale) + v.slice(1);

  return (
    <Screen footer={<>{!!error && <Note tone="bad">{error}</Note>}<Btn full testID="save" label={t(property ? "pf.saveChanges" : "pf.save")} busy={busy} disabled={!name.trim()} onPress={save} /></>}>
      <Stack.Screen options={{ gestureEnabled: !dirty }} />
      {template && !property && !room && <Note>{t("props.copiedFrom", { name: template.name })}</Note>}
      <Card style={{ gap: 14 }}>
        <Input label={t("pf.name")} hint={t("pf.nameHint")} value={name} onChangeText={setName} placeholder={t("pf.namePh")} maxLength={120} testID="name" />
        {parents.length > 0 && <Select label={t("pf.partOf")} hint={t("pf.partOf.hint")} value={roomOf || "-"} options={[{ value: "-", label: t("pf.partOf.no") }, ...parents.map((p) => ({ value: p.id, label: t("pf.partOf.yes", { name: p.name }) }))]} onChange={(v) => setRoomOf(v === "-" ? "" : v)} />}
        {!roomOf && (
          <>
            {custom ? <CustomTaxFields value={customTax} onChange={setCustomTax} /> : (
              <>
                <Select label={t("pf.country")} value={countryCode} options={countries.map((c) => ({ value: c.code, label: `${c.flag} ${c.label}` }))} onChange={(c) => { setCountryCode(c); setRegionId(""); setAccId(""); }} />
                <Select label={t("pf.city")} value={region.id} disabled={country.regions.length === 1} options={country.regions.map((r) => ({ value: r.id, label: r.name }))} onChange={(r) => { setRegionId(r); setAccId(""); }} />
                <Select label={t("pf.accType")} value={acc.id} options={region.accommodationTypes.map((a) => ({ value: a.id, label: t.raw(`a:${a.label}`) }))} onChange={setAccId} />
                <Note>
                  <Txt size="small" weight="semi">{region.taxName}</Txt>
                  <Txt size="small">{rateSummary(region, acc, now, t)}</Txt>
                  <Muted>{cap ?? t("explain.noCap")}</Muted>
                  {!!next && <Txt size="small" color="#fcd34d">{t("pf.fromDate", { date: day(next, { day: "numeric", month: "long", year: "numeric" }) })} {rateSummary(region, acc, next, t)}{nextCap ? ` · ${nextCap}` : ""}</Txt>}
                  <Muted>{[region.minTaxableAge && t("explain.childrenFree", { age: region.minTaxableAge }), t("pf.checked", { date: region.verifiedOn })].filter(Boolean).join(" ")}</Muted>
                </Note>
              </>
            )}
            <LinkText label={t(custom ? "pf.backToList" : "pf.notListed")} onPress={() => setCustom(!custom)} />
            <Input label={t("pf.licence")} hint={!custom && LICENCE_HINTS.includes(countryCode) ? k(`pf.licenceHint.${countryCode}`) : t("pf.licenceHint")} value={licence} onChangeText={setLicence} maxLength={80} autoCapitalize="characters" autoCorrect={false} />
            {extra.map((x, i) => {
              const set = (patch: Partial<ExtraLicence>) => setExtra(extra.map((y, j) => (j === i ? { ...y, ...patch } : y)));
              return (
                <View key={i} style={{ gap: 8 }}>
                  <Input value={x.name} onChangeText={(v) => set({ name: v })} placeholder={t("pf.licenceExtraName")} accessibilityLabel={t("pf.licenceExtraName")} maxLength={60} />
                  <Input value={x.number} onChangeText={(v) => set({ number: v })} placeholder={t("pf.licenceExtraNumber")} accessibilityLabel={t("pf.licenceExtraNumber")} maxLength={80} />
                  <LinkText label={t("pf.licenceRemove")} onPress={() => setExtra(extra.filter((_, j) => j !== i))} />
                </View>
              );
            })}
            {extra.length < MAX_EXTRA_LICENCES && <LinkText label={`+ ${t("pf.licenceAdd")}`} onPress={() => setExtra([...extra, { name: "", number: "" }])} />}
          </>
        )}
      </Card>

      <Head title={t("pf.docs")} />
      <Card style={{ gap: 10 }}>
        <Muted>{t("pf.docsSub")}</Muted>
        {(["off", "optional", "required"] as const).map((o) => <Check key={o} radio on={documents === o} label={k(`pf.docs.${o}`)} sub={k(`pf.docs.${o}.hint`)} onPress={() => setDocuments(o)} />)}
        {documents !== "off" && (
          <>
            <Txt size="small" weight="medium" style={{ marginTop: 6 }}>{t("dp.what")}</Txt>
            {DOCUMENT_OPTIONS.map((o) => <Check key={o.id} on={request.items.includes(o.id)} label={t(`doc.${o.id}`)} onPress={() => setRequest({ ...request, items: request.items.includes(o.id) ? request.items.filter((i) => i !== o.id) : [...request.items, o.id] })} />)}
            {request.items.includes("other") && <Input value={request.other ?? ""} onChangeText={(other) => setRequest({ ...request, other })} placeholder={t("dp.otherPh")} accessibilityLabel={t("dp.otherPh")} maxLength={120} />}
            <Select label={t("dp.who")} value={request.who} options={(["lead", "adults", "everyone"] as DocumentsFor[]).map((w) => ({ value: w, label: cap1(whoLabel(w, t)) }))} onChange={(who) => setRequest({ ...request, who })} />
            {labels.length > 1 && <Select label={t("dp.mode")} value={request.mode} options={[{ value: "any", label: t("dp.any") }, { value: "all", label: t("dp.all") }]} onChange={(mode) => setRequest({ ...request, mode })} />}
            {labels.length > 0 && <Note><Muted>{t("dp.preview")}</Muted><Txt size="small">{documentsInstruction(request, t)}{labels.map((l) => `\n• ${l}`).join("")}</Txt></Note>}
          </>
        )}
      </Card>

      <Head title={t("guest.guideTitle")} />
      <Card style={{ gap: 14 }}>
        <Muted>{t("pf.guideSub")}</Muted>
        {GUIDE.map((f) => <Input key={f.key} label={k(`gf.${f.key}`)} value={guide[f.key] ?? ""} onChangeText={(v) => setGuide({ ...guide, [f.key]: v })} placeholder={f.ph ?? k(`gf.${f.key}.ph`)} multiline={f.long} autoCapitalize={f.key.startsWith("wifi") || f.key === "mapsUrl" ? "none" : "sentences"} autoCorrect={!f.key.startsWith("wifi") && f.key !== "mapsUrl"} maxLength={4000} />)}
        <Txt weight="semi">{t("gf.notes")}</Txt>
        <Muted>{t("gf.notesHint")}</Muted>
        {notes.map((n, i) => {
          const set = (patch: Partial<(typeof notes)[number]>) => setNotes(notes.map((x, j) => (j === i ? { ...x, ...patch } : x)));
          return (
            <View key={i} style={{ gap: 9 }}>
              <Input label={t("gf.noteTitle")} value={n.title} onChangeText={(title) => set({ title })} placeholder={t("gf.noteTitle.ph")} maxLength={GUIDE_NOTES.title} />
              <Input label={t("gf.noteBody")} value={n.body} onChangeText={(v) => set({ body: v })} placeholder={t("gf.noteBody.ph")} multiline maxLength={GUIDE_NOTES.body} />
              <LinkText label={t("common.remove")} onPress={() => setNotes(notes.filter((_, j) => j !== i))} />
            </View>
          );
        })}
        {notes.length < GUIDE_NOTES.max && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Btn small kind="secondary" label={t("gf.addNote")} onPress={() => setNotes([...notes, { title: "", body: "" }])} />
            {["parking", "rubbish", "shops", "climate", "checkout"].map((x) => k(`gf.sugg.${x}`)).filter((x) => !notes.some((n) => n.title === x)).map((x) => <Btn key={x} small kind="secondary" label={`+ ${x}`} onPress={() => setNotes([...notes, { title: x, body: "" }])} />)}
          </View>
        )}
      </Card>

      {property && (
        <Card pad={false}>
          <Row icon="link" title={t("dash.newLink")} onPress={() => router.push({ pathname: "/new", params: { property: property.id } })} />
          <Row icon="calendar" title={t("nav.calendars")} value={Object.keys(property.calendars).length ? String(Object.keys(property.calendars).length) : undefined} onPress={() => router.push({ pathname: "/calendars", params: { property: property.id } })} />
          {!property.roomOf && <Row icon="plus" title={t("props.addRoom")} onPress={() => router.push({ pathname: "/property/[id]", params: { id: "new", room: property.id } })} />}
          <Row icon="copy" title={t("props.copy")} sub={t("props.copyHint")} onPress={() => router.push({ pathname: "/property/[id]", params: { id: "new", copy: property.id } })} />
          <Row icon="trash" title={t("props.delete")} danger last onPress={() => setDeleting(true)} />
        </Card>
      )}
      <Confirm open={deleting} onClose={() => setDeleting(false)} title={t("props.delete")} text={hasRooms ? t("props.hasRooms") : t("props.deleteConfirmText", { name: property?.name ?? "" })} yes={t("props.deleteConfirm")} danger onYes={async () => { await api(`/api/mobile/v1/properties/${property!.id}`, { method: "DELETE" }); allowed.current = true; setSaved(true); toast(t("props.deleted")); void refreshAll(); setTimeout(() => router.back(), 0); }} />
      <Sheet open={!!leaving} onClose={() => setLeaving(null)} title={m("m.leaveAsk")}>
        <Btn full label={m("m.stay")} onPress={() => setLeaving(null)} />
        <Btn full kind="danger" label={m("m.leave")} onPress={() => { const go = leaving; setLeaving(null); go?.(); }} />
      </Sheet>
    </Screen>
  );
}
