"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Quote } from "@/lib/calc";
import { useT } from "@/i18n/client";
import { date, money as fmtMoney } from "@/i18n/translate";
import { describeLine, guestNotes, regionNote } from "@/lib/format";
import SendPanel, { type GuestTemplates } from "../SendPanel";
import { apiFetch, errorText } from "@/lib/api";


const todayIso = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const nightsBetween = (a: string, b: string) =>
  a && b ? Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000) : 0;

/** An apartment plus a summary of the tax that applies to it (resolved on the server, incl. custom destinations). */
export type PropertyOption = {
  id: string;
  name: string;
  info: { flag: string; place: string; accLabel: string; taxName: string; basis: string; percent?: number; currency: string; minTaxableAge?: number };
};

/** Host fills in the stay; the guest only ever sees the resulting payment page. */
export type Prefill = {
  propertyId?: string; checkIn?: string; checkOut?: string; bookingRef?: string; guestName?: string;
  /** Editing an unpaid link: its id and the rest of what was entered. */
  editId?: string; adults?: number; childAges?: number[]; nightlyPrice?: string; guestEmail?: string; guestPhone?: string;
  /** The guest enters the party size on their page (calendar links never share it). */
  byGuest?: boolean;
  /** The party size came from the host's connected system, for a booking made on this platform. */
  via?: string;
  /** Booked on Airbnb: no payment link, the host collects on arrival. */
  airbnb?: boolean;
};

export default function RequestForm({ properties, prefill = {}, templates }: { properties: PropertyOption[]; prefill?: Prefill; templates: GuestTemplates }) {
  const t = useT();
  const money = (c: number, cur = "EUR") => fmtMoney(c, cur, t.locale);
  const fmtLong = (iso: string) => date(iso, t.locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const [propertyId, setPropertyId] = useState(
    properties.some((p) => p.id === prefill.propertyId) ? prefill.propertyId! : properties[0].id,
  );
  const property = properties.find((p) => p.id === propertyId) ?? properties[0];
  const info = property.info;
  const currencySymbol =
    new Intl.NumberFormat("en-GB", { style: "currency", currency: info.currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? info.currency;

  const validDates = !!prefill.checkIn && !!prefill.checkOut && prefill.checkOut > prefill.checkIn;
  const [checkIn, setCheckIn] = useState(validDates ? prefill.checkIn! : todayIso());
  const [checkOut, setCheckOut] = useState(validDates ? prefill.checkOut! : addDays(todayIso(), 7));
  const nights = nightsBetween(checkIn, checkOut);

  function changeCheckIn(v: string) {
    // Keep the stay length when moving check-in; never let check-out fall on/before check-in.
    if (v && checkIn) setCheckOut(addDays(v, Math.max(1, nights)));
    setCheckIn(v);
  }
  const [adults, setAdults] = useState(prefill.adults ?? 2);
  // Calendar links never include the party size: for those bookings the guest enters it, unless the host does.
  const [guestCounts, setByGuest] = useState(!!prefill.byGuest);
  const [airbnb, setAirbnb] = useState(!!prefill.airbnb);
  const byGuest = guestCounts && !airbnb;
  const [childAges, setChildAges] = useState<number[]>(prefill.childAges ?? []);
  const [nightlyPrice, setNightlyPrice] = useState(prefill.nightlyPrice ?? "");
  const [guestName, setGuestName] = useState(prefill.guestName ?? "");
  const [guestEmail, setGuestEmail] = useState(prefill.guestEmail ?? "");
  const [guestPhone, setGuestPhone] = useState(prefill.guestPhone ?? "");
  const [bookingRef, setBookingRef] = useState(prefill.bookingRef ?? "");

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ url: string } | null>(null);

  // Remember the last property used: most hosts send links for the same place every time.
  useEffect(() => {
    try {
      if (prefill.propertyId) return; // came from an imported booking: keep its apartment
      const last = localStorage.getItem("etp:lastProperty");
      if (last && properties.some((p) => p.id === last)) setPropertyId(last);
    } catch {}
  }, [properties, prefill.propertyId]);

  const stay = useMemo(
    () => ({ propertyId, checkIn, nights, adults: byGuest ? 1 : adults, childAges: byGuest ? [] : childAges, nightlyPrice }),
    [propertyId, checkIn, nights, adults, childAges, nightlyPrice, byGuest],
  );

  useEffect(() => {
    if (stay.nights < 1) {
      setQuote(null);
      setQuoteError(t("form.checkoutAfter"));
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch("/api/host/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(stay),
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (res.ok) {
          setQuote(data);
          setQuoteError(null);
        } else {
          setQuote(null);
          setQuoteError(errorText(new Error(data.error), t));
        }
      } catch {
        /* aborted */
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [stay, t]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await apiFetch("/api/host/requests", {
        method: prefill.editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...stay, guestsByGuest: byGuest, platform: airbnb ? "airbnb" : undefined, propertyId, guestName, guestEmail, guestPhone, bookingRef, id: prefill.editId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      try {
        localStorage.setItem("etp:lastProperty", propertyId);
      } catch {}
      setCreated({ url: `${window.location.origin}${data.path}` });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(errorText(err, t));
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setCreated(null);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setBookingRef("");
    setChildAges([]);
    setNightlyPrice("");
    setAirbnb(false);
  }

  if (created && quote) {
    return (
      <div className="mx-auto max-w-2xl">
        <SendPanel
          url={created.url}
          guestName={guestName}
          guestEmail={guestEmail}
          guestPhone={guestPhone}
          amount={byGuest ? "" : money(quote.totalCents, quote.currency)}
          taxName={quote.taxName}
          checkIn={quote.checkIn}
          checkOut={quote.checkOut}
          propertyName={property.name}
          templates={templates}
          updated={!!prefill.editId}
          airbnb={airbnb}
        />
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => (prefill.editId ? (window.location.href = "/host/new") : reset())} className="btn btn-primary">
            <Icon name="plus" size={15} /> {t("form.another")}
          </button>
          <a href="/host" className="btn btn-secondary">
            {t("form.backToDashboard")}
          </a>
        </div>
      </div>
    );
  }

  const setChildCount = (n: number) =>
    setChildAges((prev) => (n > prev.length ? [...prev, ...Array(n - prev.length).fill(8)] : prev.slice(0, n)));

  return (
    <form onSubmit={create} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="min-w-0 space-y-6">
        <Card step={1} title={t("form.whichApartment")}>
          {properties.length > 1 ? (
            <select className="input" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} aria-label={t("form.whichApartment")}>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          ) : (
            <p className="flex h-11 items-center rounded-[var(--r-sm)] border border-[var(--line)] bg-white/[0.03] px-3 font-medium">{property.name}</p>
          )}
          <p className="mt-3 text-xs text-[var(--muted)]">
            {info.flag} {info.place} · {info.accLabel} · {info.taxName} ·{" "}
            <Link href={`/host/properties/${property.id}`} className="underline">{t("form.editGuide")}</Link> ·{" "}
            <Link href="/host/properties/new" className="link">+ {t("form.addAnother")}</Link>
          </p>
        </Card>

        <Card step={2} title={t("form.stay")}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("form.checkIn")}>
              <input type="date" className="input" value={checkIn} onChange={(e) => changeCheckIn(e.target.value)} required />
            </Field>
            <Field label={t("form.checkOut")}>
              <input
                type="date"
                className="input"
                value={checkOut}
                min={checkIn ? addDays(checkIn, 1) : undefined}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </Field>
            <p className="-mt-1 text-sm text-[var(--muted)] sm:col-span-2">
              {nights >= 1 ? (
                <>
                  <span className="font-medium text-[var(--ink)]">{t.plural("line.nights", nights)}</span> · <span suppressHydrationWarning>{`${fmtLong(checkIn)} → ${fmtLong(checkOut)}`}</span>
                </>
              ) : (
                <span className="text-red-300">{t("form.checkoutAfter")}</span>
              )}
            </p>
            {info.basis === "percent" && (
              <Field label={t("form.pricePerNight")} className="sm:col-span-2" hint={t("form.percentHint", { pct: info.percent ?? "" })}>
                <div className="relative">
                  <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">{currencySymbol}</span>
                  <input type="number" inputMode="decimal" min="1" step="0.01" className={`input ${currencySymbol.length > 1 ? "ps-12" : "ps-7"}`} placeholder="150.00" value={nightlyPrice} onChange={(e) => setNightlyPrice(e.target.value)} required />
                </div>
              </Field>
            )}
            <label className={`flex cursor-pointer items-start gap-3 rounded-[var(--r-sm)] border p-3 text-sm sm:col-span-2 ${airbnb ? "border-[var(--line-strong)] bg-white/[0.06]" : "border-[var(--line)]"}`}>
              <input type="checkbox" className="mt-0.5" checked={airbnb} onChange={(e) => setAirbnb(e.target.checked)} />
              <span>
                <span className="block font-medium">{t("air.option")}</span>
                <span className="block text-xs text-[var(--muted)]">{t("air.optionSub")}</span>
              </span>
            </label>
            {!airbnb && <fieldset className="sm:col-span-2">
              <legend className="label">{t("form.whoCounts")}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {([true, false] as const).map((v) => (
                  <label key={String(v)} className={`flex cursor-pointer items-start gap-3 rounded-[var(--r-sm)] border p-3 text-sm ${byGuest === v ? "border-[var(--line-strong)] bg-white/[0.06]" : "border-[var(--line)]"}`}>
                    <input type="radio" name="whoCounts" className="mt-0.5" checked={byGuest === v} onChange={() => setByGuest(v)} />
                    <span>
                      <span className="block font-medium">{t(v ? "form.byGuest" : "form.byHost")}</span>
                      <span className="block text-xs text-[var(--muted)]">{t(v ? "form.byGuestSub" : "form.byHostSub")}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>}
            {!byGuest && (
              <>
                <p role="note" className={`note sm:col-span-2 ${prefill.via ? "note-info" : "note-warning"}`}>
                  <Icon name={prefill.via ? "info" : "alert"} size={16} className="mt-0.5 shrink-0" />
                  <span>
                    {prefill.via ? (
                      <>
                        {t("form.fromPms")}
                        {prefill.via === "airbnb" && (info.minTaxableAge ?? 0) > 13 && <> {t("form.airbnbAdults", { age: info.minTaxableAge! })}</>}
                      </>
                    ) : (
                      <><strong className="font-semibold">{t("form.checkGuestsTitle")}</strong> {t("form.checkGuestsText")}</>
                    )}
                  </span>
                </p>
                <Field label={t("form.adults")}>
                  <Stepper value={adults} min={1} max={20} onChange={setAdults} />
                </Field>
                <Field label={t("form.children")}>
                  <Stepper value={childAges.length} min={0} max={10} onChange={setChildCount} />
                </Field>
              </>
            )}
          </div>
          {!byGuest && childAges.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-sm font-medium">{t("form.childAges")}</div>
              <div className="flex flex-wrap gap-2">
                {childAges.map((age, i) => (
                  <select
                    key={i}
                    aria-label={t("form.childAge", { n: i + 1 })}
                    className="input w-auto"
                    value={age}
                    onChange={(e) => setChildAges((prev) => prev.map((a, j) => (j === i ? Number(e.target.value) : a)))}
                  >
                    {Array.from({ length: 18 }, (_, a) => (
                      <option key={a} value={a}>
                        {t.plural("form.years", a)}
                      </option>
                    ))}
                  </select>
                ))}
              </div>
              {!!info.minTaxableAge && <p className="mt-2 text-xs text-[var(--muted)]">{t("explain.childrenFree", { age: info.minTaxableAge })}</p>}
            </div>
          )}
        </Card>

        <Card step={3} title={`${t("receipt.guest")} ${t("common.optional")}`}>
          {/* Optional: the guest can add their own details when paying. Folded unless something is already filled in. */}
          <details className="group" open={!!(prefill.guestName || prefill.guestEmail || prefill.guestPhone || prefill.bookingRef) || undefined}>
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)] [&::-webkit-details-marker]:hidden">
              <Icon name="chevronRight" size={14} className="transition-transform group-open:rotate-90" /> {t("form.guestOptional")}
            </summary>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={`${t("form.guestName")} ${t("common.optional")}`} hint={t("form.guestNameHint")}>
                <input className="input" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
              </Field>
              <Field label={`${t("form.bookingRef")} ${t("common.optional")}`} hint={t("form.bookingRefHint")}>
                <input className="input" value={bookingRef} onChange={(e) => setBookingRef(e.target.value)} />
              </Field>
              <Field label={`${t("form.guestEmail")} ${t("common.optional")}`} hint={t("form.guestEmailHint")}>
                <input type="email" className="input" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
              </Field>
              <Field label={`${t("form.guestMobile")} ${t("common.optional")}`} hint={t("form.guestMobileHint")}>
                <input type="tel" className="input" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="+356 …" />
              </Field>
            </div>
          </details>
        </Card>
      </div>

      <aside className="lg:sticky lg:top-8">
        <div className="panel panel-pad bg-[image:var(--panel-raised)]">
          <h2 className="eyebrow">{t("form.guestWillPay")}</h2>
          {quote && byGuest && quote.totalCents > 0 ? (
            <p className="mt-4 text-sm text-[var(--muted)]">{t("form.amountLater")}</p>
          ) : quote ? (
            <>
              <ul className="mt-4 space-y-2 text-sm">
                {quote.lines.map((l, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">{describeLine(l, quote.currency, t)}</span>
                    <span className="tabular-nums">{money(l.amountCents, quote.currency)}</span>
                  </li>
                ))}
                {quote.feeCents > 0 && (
                  <li className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">{t("common.serviceFee")}</span>
                    <span className="tabular-nums">{money(quote.feeCents, quote.currency)}</span>
                  </li>
                )}
              </ul>
              <div className="divider my-5" />
              <div className="flex items-end justify-between gap-3">
                <span className="pb-1 text-sm font-medium text-[var(--muted)]">{t("dash.col.total")}</span>
                <span className="amount-hero">{money(quote.totalCents, quote.currency)}</span>
              </div>
              {quote.hostNotes.length > 0 && (
                <p className="note note-warning mt-4 text-xs">{t("form.noteForYou")} {regionNote(quote.regionId, quote.hostNotes.join(" "), t)}</p>
              )}
              {guestNotes(quote, t).length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                  {guestNotes(quote, t).map((n) => (
                    <li key={n}>• {n}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted)]">{quoteError ?? t("form.calculating")}</p>
          )}
          {submitError && <p className="note note-danger mt-4">{submitError}</p>}
          <button
            type="submit"
            disabled={!quote || quote.totalCents === 0 || submitting}
            className="btn btn-primary btn-lg mt-6 w-full disabled:cursor-not-allowed"
          >
            {submitting ? t("form.creating") : quote && quote.totalCents === 0 ? t("form.noTax") : prefill.editId ? t("edit.save") : t(airbnb ? "air.create" : "form.createFor", { name: property.name })}
          </button>
        </div>
      </aside>
    </form>
  );
}


function Card({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="panel panel-pad">
      <h2 className="mb-5 flex items-center gap-3 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[image:var(--silver-soft)] text-xs font-bold text-[var(--on-accent)] shadow-[0_0_0_4px_rgba(255,255,255,0.04)]">{step}</span>
        {title}
      </h2>
      {children}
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

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (n: number) => void }) {
  const btn = "btn btn-secondary btn-icon h-11 w-11 shrink-0 text-lg";
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="−">
        −
      </button>
      <input
        type="number"
        className="input text-center tabular-nums"
        value={value}
        min={min}
        max={max}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
      />
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+">
        +
      </button>
    </div>
  );
}
