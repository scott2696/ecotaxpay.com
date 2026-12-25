"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";
import { useState } from "react";
import type { Property, Guide, GuideNote, GuideTextField, DocumentsSetting } from "@/lib/store";
import { MAX_EXTRA_LICENCES, type ExtraLicence } from "@/lib/licences";
import { DEFAULT_DOCUMENTS_REQUEST, type DocumentsRequest } from "@/lib/documents";
import { capSummary, rateSummary } from "@/lib/explain";
import { COUNTRIES, DEFAULT_REGION_ID, findRegion } from "@/lib/taxRules";

import CustomTaxFields, { toForm, type CustomTaxForm } from "./CustomTaxFields";
import DocumentsPicker from "./DocumentsPicker";
import { GUIDE_NOTES } from "@/lib/guideLimits";
import { apiFetch, errorText } from "@/lib/api";

// Labels/placeholders are translated: "gf.<key>" and "gf.<key>.ph" in i18n/messages.
const GUIDE: { key: GuideTextField; long?: boolean; latinPlaceholder?: string }[] = [
  { key: "address" },
  { key: "mapsUrl", latinPlaceholder: "https://maps.app.goo.gl/…" },
  { key: "checkInTime", latinPlaceholder: "15:00" },
  { key: "checkOutTime", latinPlaceholder: "10:00" },
  { key: "directions", long: true },
  { key: "access", long: true },
  { key: "wifiName", latinPlaceholder: "Seaview_5G" },
  { key: "wifiPassword", latinPlaceholder: "••••••••" },
  { key: "houseRules", long: true },
  { key: "contact" },
  { key: "other", long: true },
];

const DOC_OPTIONS: DocumentsSetting[] = ["off", "optional", "required"];

/** Countries whose registration / licence number has its own name and hint ("pf.licenceHint.<code>"). */
const LICENCE_HINT_COUNTRIES = ["MT", "IT", "ES", "PT", "GR", "AT", "HR", "CZ", "SI", "GB", "NL", "DE", "US"];

/**
 * `property` = edit it; `template` = new one prefilled from another apartment.
 * `parents` = the host's properties this one could be a room in; `roomOf` = the one it is a room in.
 * `homeCountry` = where the host is (best guess): a brand-new apartment starts in that country when we cover it.
 */
export default function PropertyForm({ property, template, connectAfter, returnToCalendars, homeCountry, parents = [], roomOf: startRoomOf }: { parents?: { id: string; name: string }[]; roomOf?: string; property?: Property; template?: Property; connectAfter?: string; returnToCalendars?: boolean; homeCountry?: string | null }) {
  const base = property ?? template;
  const t = useT();
  const k = (key: string, vars?: Record<string, string | number>) => t(key as MessageKey, vars);
  const router = useRouter();
  const home = COUNTRIES.find((c) => c.code === homeCountry);
  const startRegion = findRegion(base?.regionId ?? home?.regions[0].id ?? DEFAULT_REGION_ID) ?? findRegion(COUNTRIES[0].regions[0].id)!;
  const [roomOf, setRoomOf] = useState(startRoomOf ?? "");
  const [name, setName] = useState(property?.name ?? "");
  // Licence numbers belong to one property, so they are never copied from another apartment.
  const [licenceNumber, setLicenceNumber] = useState(property?.licenceNumber ?? "");
  const [extraLicences, setExtraLicences] = useState<ExtraLicence[]>(property?.extraLicences ?? []);
  const setExtra = (i: number, patch: Partial<ExtraLicence>) => setExtraLicences(extraLicences.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  const [countryCode, setCountryCode] = useState(startRegion.country.code);
  const country = COUNTRIES.find((c) => c.code === countryCode)!;
  const [regionId, setRegionId] = useState(startRegion.region.id);
  const region = country.regions.find((r) => r.id === regionId) ?? country.regions[0];
  const [accId, setAccId] = useState(base?.accommodationTypeId ?? region.accommodationTypes[0].id);
  const acc = region.accommodationTypes.find((a) => a.id === accId) ?? region.accommodationTypes[0];
  const [documents, setDocuments] = useState<DocumentsSetting>(base?.documents ?? "off");
  const [documentsRequest, setDocumentsRequest] = useState<DocumentsRequest>(base?.documentsRequest ?? DEFAULT_DOCUMENTS_REQUEST);
  const [guide, setGuide] = useState<Guide>({ ...(base?.guide ?? {}) });
  // Calendar links are specific to one listing, so they are never copied from another apartment.
  // Calendar links are managed on the "Connect calendars" page (any number of platforms).
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // "Other destination": the host sets their own rate.
  // A new apartment for a host in a country we don't cover starts on "my destination isn't listed".
  const [custom, setCustom] = useState(base ? base.regionId === "custom" : !!homeCountry && !home);
  const [customForm, setCustomForm] = useState<CustomTaxForm>(toForm(base?.customTax));
  const countryName = (code: string, fallback: string) => {
    try {
      return new Intl.DisplayNames([t.locale], { type: "region" }).of(code) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const sortedCountries = [...COUNTRIES].sort((a, b) => countryName(a.code, a.name).localeCompare(countryName(b.code, b.name), t.locale));
  const today = new Date().toISOString().slice(0, 10);

  function pickCountry(code: string) {
    if (code === "__custom") return setCustom(true);
    setCustom(false);
    const c = COUNTRIES.find((x) => x.code === code)!;
    setCountryCode(code);
    setRegionId(c.regions[0].id);
    setAccId(c.regions[0].accommodationTypes[0].id);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch("/api/host/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: property?.id,
          name,
          roomOf: roomOf || undefined,
          licenceNumber,
          extraLicences,
          ...(custom
            ? { regionId: "custom", accommodationTypeId: "custom", customTax: customForm }
            : { regionId: region.id, accommodationTypeId: acc.id }),
          documents,
          documentsRequest,
          guide,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(
        connectAfter
          ? `/host?apt=${encodeURIComponent(data.id)}&platform=${encodeURIComponent(connectAfter)}#calendars`
          : returnToCalendars
            ? "/host#calendars"
            : "/host/properties?saved=1",
      );
      router.refresh();
    } catch (err) {
      setError(errorText(err, t));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <Card title={t("pf.apartment")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("pf.name")} className="sm:col-span-2" hint={t("pf.nameHint")}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("pf.namePh")} required />
          </Field>
          {parents.length > 0 && (
            <Field label={t("pf.partOf")} className="sm:col-span-2" hint={t("pf.partOf.hint")}>
              <select className="input" value={roomOf} onChange={(e) => setRoomOf(e.target.value)}>
                <option value="">{t("pf.partOf.no")}</option>
                {parents.map((p) => <option key={p.id} value={p.id}>{t("pf.partOf.yes", { name: p.name })}</option>)}
              </select>
            </Field>
          )}
          {!roomOf && (
          <>
          <Field label={t("pf.country")}>
            <select className="input" value={custom ? "__custom" : countryCode} onChange={(e) => pickCountry(e.target.value)}>
              {sortedCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {countryName(c.code, c.name)}
                </option>
              ))}
              <option value="__custom">{t("pf.other")}</option>
            </select>
            {/* The manual option, visible without opening the list. */}
            <button
              type="button"
              onClick={() => pickCountry(custom ? countryCode : "__custom")}
              className="mt-2 text-start text-sm text-[var(--accent)] underline underline-offset-2 hover:brightness-125"
            >
              {custom ? t("pf.backToList") : t("pf.notListed")}
            </button>
          </Field>
          {custom ? (
            <CustomTaxFields value={customForm} onChange={setCustomForm} />
          ) : (
          <>
          <Field label={t("pf.city")}>
            <select
              className="input"
              value={region.id}
              onChange={(e) => {
                setRegionId(e.target.value);
                setAccId(country.regions.find((r) => r.id === e.target.value)!.accommodationTypes[0].id);
              }}
              disabled={country.regions.length === 1}
            >
              {country.regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 text-sm font-medium">{t("pf.accType")}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {region.accommodationTypes.map((a) => (
                <Choice key={a.id} checked={a.id === acc.id} onChange={() => setAccId(a.id)} name="acc">
                  {t.raw(`a:${a.label}`)}
                </Choice>
              ))}
            </div>
          </fieldset>
          <div className="rounded-lg bg-[var(--bg)] p-3 text-sm sm:col-span-2">
            <div className="font-medium">{region.taxName}</div>
            <div>{rateSummary(region, acc, today, t)}</div>
            {(() => {
              // A rate change is scheduled (e.g. Malta 1 Jan 2027): show what this type will pay from then.
              const next = acc.seasons
                ?.map((x) => x.validFrom)
                .filter((d): d is string => !!d && d > today)
                .sort()[0];
              if (!next) return null;
              const cap = capSummary(region, acc, next, t);
              return (
                <div className="mt-1 text-amber-200">
                  {t("pf.fromDate", { date: new Date(next + "T00:00:00").toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" }) })}{" "}
                  {rateSummary(region, acc, next, t)}
                  {cap ? ` · ${t("pf.capped", { cap })}` : ""}
                </div>
              );
            })()}
            <div className={capSummary(region, acc, today) ? "text-emerald-300" : "text-[var(--muted)]"}>
              {capSummary(region, acc, today, t) ? t("pf.capped", { cap: capSummary(region, acc, today, t)! }) : t("explain.noCap")}
            </div>
            <div className="mt-1 text-xs text-[var(--muted)]">
              {region.minTaxableAge ? `${t("explain.childrenFree", { age: region.minTaxableAge })} ` : ""}
              {region.childReduction ? `${t("explain.reduced", { from: region.childReduction.fromAge, to: region.childReduction.toAge, pct: Math.round(region.childReduction.multiplier * 100) })} ` : ""}
              {t("pf.checked", { date: region.verifiedOn })} <Link href="/host/rates" className="underline">{t("pf.seeRates")}</Link>
            </div>
          </div>
          </>
          )}
          {/* After the location: the licence / registration number differs per country. */}
          <Field
            label={t("pf.licence")}
            className="sm:col-span-2"
            hint={!custom && LICENCE_HINT_COUNTRIES.includes(countryCode) ? k(`pf.licenceHint.${countryCode}`) : t("pf.licenceHint")}
          >
            <input className="input" value={licenceNumber} onChange={(e) => setLicenceNumber(e.target.value)} maxLength={80} />
          </Field>
          {/* Some places need more than one number for the same apartment. */}
          <div className="space-y-2 sm:col-span-2">
            {extraLicences.map((x, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <input className="input" value={x.name} onChange={(e) => setExtra(i, { name: e.target.value })} maxLength={60} placeholder={t("pf.licenceExtraName")} aria-label={t("pf.licenceExtraName")} />
                <input className="input" value={x.number} onChange={(e) => setExtra(i, { number: e.target.value })} maxLength={80} placeholder={t("pf.licenceExtraNumber")} aria-label={t("pf.licenceExtraNumber")} />
                <button type="button" onClick={() => setExtraLicences(extraLicences.filter((_, n) => n !== i))} className="text-start text-sm text-[var(--muted)] underline sm:px-2">
                  {t("pf.licenceRemove")}
                </button>
              </div>
            ))}
            {extraLicences.length < MAX_EXTRA_LICENCES && (
              <button type="button" onClick={() => setExtraLicences([...extraLicences, { name: "", number: "" }])} className="text-sm text-[var(--accent)] underline underline-offset-2 hover:brightness-125">
                + {t("pf.licenceAdd")}
              </button>
            )}
            <p className="help">{t("pf.licencePerApartment")}</p>
          </div>
          </>
          )}
        </div>
      </Card>


      <Card title={t("pf.docs")} subtitle={t("pf.docsSub")}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {DOC_OPTIONS.map((o) => (
            <Choice key={o} checked={documents === o} onChange={() => setDocuments(o)} name="docs">
              <span className="font-medium">{k(`pf.docs.${o}`)}</span>
              <span className="block text-xs text-[var(--muted)]">{k(`pf.docs.${o}.hint`)}</span>
            </Choice>
          ))}
        </div>
        {documents !== "off" && (
          <div className="mt-5">
            <DocumentsPicker value={documentsRequest} onChange={setDocumentsRequest} />
          </div>
        )}
      </Card>

      <Card title={t("guest.guideTitle")} subtitle={t("pf.guideSub")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {GUIDE.map((f) => (
            <Field key={f.key} label={k(`gf.${f.key}`)} className={f.long ? "sm:col-span-2" : ""}>
              {f.long ? (
                <textarea
                  className="input h-auto min-h-24 py-2 leading-relaxed"
                  value={guide[f.key] ?? ""}
                  placeholder={f.latinPlaceholder ?? k(`gf.${f.key}.ph`)}
                  onChange={(e) => setGuide({ ...guide, [f.key]: e.target.value })}
                />
              ) : (
                <input
                  className="input"
                  value={guide[f.key] ?? ""}
                  placeholder={f.latinPlaceholder ?? k(`gf.${f.key}.ph`)}
                  onChange={(e) => setGuide({ ...guide, [f.key]: e.target.value })}
                />
              )}
            </Field>
          ))}
        </div>
        <GuideNotes notes={guide.notes ?? []} onChange={(notes) => setGuide({ ...guide, notes })} />
      </Card>

      {error && <p className="note note-danger">{error}</p>}
      <div className="flex gap-3">
        <button disabled={saving} className="btn btn-primary btn-lg">
          {saving ? t("pf.saving") : property ? t("pf.saveChanges") : t("pf.save")}
        </button>
        <Link href="/host/properties" className="btn btn-secondary btn-lg">
          {t("pf.cancel")}
        </Link>
      </div>
    </form>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="panel panel-pad">
      <h2 className="panel-title text-base">{title}</h2>
      {subtitle && <p className="panel-sub">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="help block">{hint}</span>}
    </label>
  );
}

function Choice({ checked, onChange, name, children }: { checked: boolean; onChange: () => void; name: string; children: React.ReactNode }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition ${
        checked ? "border-[var(--accent)] bg-[var(--soft)]" : "border-[var(--line)] hover:bg-[var(--bg)]"
      }`}
    >
      <input type="radio" name={name} className="mt-0.5 accent-[var(--accent)]" checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

const NOTE_SUGGESTIONS = ["parking", "rubbish", "shops", "climate", "checkout"] as const;

/** Host's own extra guide sections: a heading and text each, added as needed. */
function GuideNotes({ notes, onChange }: { notes: GuideNote[]; onChange: (notes: GuideNote[]) => void }) {
  const t = useT();
  const k = (key: string) => t(key as MessageKey);
  const set = (i: number, patch: Partial<GuideNote>) => onChange(notes.map((n, j) => (j === i ? { ...n, ...patch } : n)));
  const add = (title = "") => notes.length < GUIDE_NOTES.max && onChange([...notes, { title, body: "" }]);
  const used = new Set(notes.map((n) => n.title));
  return (
    <div className="mt-6 border-t border-[var(--line)] pt-5">
      <h3 className="font-semibold">{t("gf.notes")}</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("gf.notesHint")}</p>

      <div className="mt-4 space-y-3">
        {notes.map((n, i) => (
          <div key={i} className="panel-inset p-4">
            <div className="flex items-end gap-3">
              <label className="block flex-1">
                <span className="mb-1.5 block text-sm font-medium">{t("gf.noteTitle")}</span>
                <input className="input" value={n.title} maxLength={GUIDE_NOTES.title} placeholder={t("gf.noteTitle.ph")} onChange={(e) => set(i, { title: e.target.value })} />
              </label>
              <button
                type="button"
                onClick={() => onChange(notes.filter((_, j) => j !== i))}
                className="btn btn-quiet h-11 hover:text-red-300"
              >
                {t("common.remove")}
              </button>
            </div>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-sm font-medium">{t("gf.noteBody")}</span>
              <textarea
                className="input h-auto min-h-20 py-2 leading-relaxed"
                value={n.body}
                maxLength={GUIDE_NOTES.body}
                placeholder={t("gf.noteBody.ph")}
                onChange={(e) => set(i, { body: e.target.value })}
              />
            </label>
          </div>
        ))}
      </div>

      {notes.length < GUIDE_NOTES.max && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => add()} className="rounded-lg border border-[var(--line-strong)] px-4 py-2 text-sm font-medium hover:bg-[var(--soft)]">
            {t("gf.addNote")}
          </button>
          <span className="ms-1 text-sm text-[var(--muted)]">{t("gf.suggest")}</span>
          {NOTE_SUGGESTIONS.map((s) => k(`gf.sugg.${s}`)).filter((title) => !used.has(title)).map((title) => (
            <button key={title} type="button" onClick={() => add(title)} className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
              <Icon name="plus" size={14} /> {title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
