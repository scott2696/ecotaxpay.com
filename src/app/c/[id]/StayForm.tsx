"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";

const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

export default function StayForm({ id, today, min, max, minTaxableAge }: { id: string; today: string; min: string; max: string; minTaxableAge?: number }) {
  const t = useT();
  const [where, setWhere] = useState<"" | "airbnb" | "other">("");
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(0); // no guess: the guest has to choose
  const [ages, setAges] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [free, setFree] = useState(false);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFree(false);
    try {
      const res = await apiFetch(`/api/c/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ platform: where, checkIn, checkOut, adults, childAges: ages }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.path) return void window.location.assign(data.path);
      setFree(true);
    } catch (err) {
      setError(errorText(err, t));
    }
    setBusy(false);
  }

  const step = (value: number, set: (n: number) => void, least: number, most: number, label: string) => (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" aria-label={`${label} −`} onClick={() => set(Math.max(least, value - 1))} disabled={value <= least} className="btn btn-secondary btn-icon h-11 w-11 text-lg">−</button>
      <span className="w-10 text-center text-lg font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label={`${label} +`} onClick={() => set(Math.min(most, value + 1))} disabled={value >= most} className="btn btn-secondary btn-icon h-11 w-11 text-lg">+</button>
    </div>
  );

  return (
    <form onSubmit={go} className="panel panel-pad space-y-5">
      <fieldset>
        <legend className="label">{t("acard.where")}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["airbnb", "other"] as const).map((v) => (
            <label key={v} className={`flex cursor-pointer items-center gap-3 rounded-[var(--r-sm)] border p-3 text-sm font-medium ${where === v ? "border-[var(--line-strong)] bg-white/[0.06]" : "border-[var(--line)]"}`}>
              <input type="radio" name="where" checked={where === v} onChange={() => setWhere(v)} />
              {v === "airbnb" ? "Airbnb" : t("acard.elsewhere")}
            </label>
          ))}
        </div>
      </fieldset>

      {where === "airbnb" && (
        <p className="note note-info" role="status"><Icon name="info" size={16} className="mt-0.5 shrink-0" /> <span>{t("acard.airbnb")}</span></p>
      )}

      {where === "other" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">{t("form.checkIn")}</span>
              <input type="date" className="input" value={checkIn} min={min} max={max} onChange={(e) => setCheckIn(e.target.value)} required />
            </label>
            <label className="block">
              <span className="label">{t("form.checkOut")}</span>
              <input type="date" className="input" value={checkOut} min={checkIn ? nextDay(checkIn) : undefined} onChange={(e) => setCheckOut(e.target.value)} required />
            </label>
            <div>
              <div className="label">{t("form.adults")}</div>
              {step(adults, setAdults, 0, 20, t("form.adults"))}
            </div>
            <div>
              <div className="label">{t("form.children")}</div>
              {step(ages.length, (n) => setAges(n > ages.length ? [...ages, -1] : ages.slice(0, n)), 0, 10, t("form.children"))}
            </div>
          </div>
          {ages.length > 0 && (
            <div>
              <div className="mb-2 text-sm font-medium">{t("form.childAges")}</div>
              <div className="flex flex-wrap gap-2">
                {ages.map((age, i) => (
                  <select key={i} className="input h-10 w-auto text-sm" value={age} onChange={(e) => setAges(ages.map((a, j) => (j === i ? Number(e.target.value) : a)))} aria-label={`${t("form.childAges")} ${i + 1}`}>
                    {age < 0 && <option value={-1}>{t("guests.chooseAge")}</option>}
                    {Array.from({ length: 18 }, (_, a) => <option key={a} value={a}>{t.plural("guests.age", a)}</option>)}
                  </select>
                ))}
              </div>
              {minTaxableAge ? <p className="mt-2 text-xs text-[var(--muted)]">{t("explain.childrenFree", { age: minTaxableAge })}</p> : null}
            </div>
          )}
          {error && <p className="note note-danger" role="alert">{error}</p>}
          {free && <p className="note note-success" role="status">{t("form.noTax")}</p>}
          <button disabled={busy || !checkOut || adults < 1 || ages.some((a) => a < 0)} className="btn btn-primary btn-lg w-full">
            {busy ? t("common.wait") : t("guests.calculate")}
          </button>
        </>
      )}
    </form>
  );
}
