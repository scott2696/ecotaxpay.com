"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";

export type PlanOption = { id: string; months: number; label: string; perMonthLabel: string; savePct: number };

/** The per-property plan: `unit` is the price per property in `currency`, `label` the same as text. */
export type ManagerOption = { currency: string; unit: number; label: string; min: number; max: number };

/** "€30" / "€12.50" for a number of properties. */
export function managerTotal(m: ManagerOption, count: number, locale: string) {
  const amount = Math.round(m.unit * count * 100) / 100;
  const digits = Number.isInteger(amount) ? 0 : 2;
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : locale, { style: "currency", currency: m.currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount);
}

/**
 * Choose a subscription plan: 1, 3, 6 or 12 months, or (with `manager`) a price per property.
 * Works in a client form (onChange) or a server form (`plan` and `properties` fields).
 */
export default function PlanPicker({ plans, value, defaultValue, onChange, name = "plan", manager, count, defaultCount, onCount }: { plans: PlanOption[]; value?: string; defaultValue?: string; onChange?: (id: string) => void; name?: string; manager?: ManagerOption; count?: string; defaultCount?: number; onCount?: (n: string) => void }) {
  const t = useT();
  const [own, setOwn] = useState(value ?? (plans.some((p) => p.id === defaultValue) || (manager && defaultValue === "manager") ? defaultValue : plans[0]?.id));
  const [ownCount, setOwnCount] = useState(String(defaultCount ?? manager?.min ?? ""));
  const properties = count ?? ownCount;
  const pick = (id: string) => {
    setOwn(id);
    onChange?.(id);
  };
  const selected = value ?? own;
  const best = plans.reduce((a, b) => (b.savePct > a.savePct ? b : a), plans[0]);
  return (
    <fieldset>
      <legend className="label">{t("plan.choose")}</legend>
      <div className="grid grid-cols-2 gap-2">
        {plans.map((p) => {
          const on = p.id === selected;
          return (
            <label
              key={p.id}
              className={`relative flex cursor-pointer flex-col rounded-[var(--r-md)] border p-3 transition-colors ${
                on ? "border-[var(--line-strong)] bg-white/[0.07] shadow-[var(--edge)]" : "border-[var(--line)] hover:border-[var(--line-strong)]"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={p.id}
                checked={on}
                onChange={() => pick(p.id)}
                className="sr-only"
              />
              <span className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                {t(`plan.name.${p.id}` as MessageKey)}
                {p.savePct > 0 && <span className={`pill ${p.id === best.id ? "pill-success" : "pill-neutral"} pill-plain h-5 px-1.5 text-[10px]`}>{t("plan.save", { pct: p.savePct })}</span>}
              </span>
              <span className="mt-1 text-lg font-semibold tabular-nums tracking-tight">{p.label}</span>
              <span className="text-[11px] text-[var(--muted)]">{p.months > 1 ? t("plan.perMonth", { amount: p.perMonthLabel }) : t("plan.every.monthly")}</span>
              {p.id === best.id && p.savePct > 0 && <span className="absolute -top-2 end-2 rounded-full bg-[image:var(--silver-soft)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--on-accent)]">{t("plan.best")}</span>}
            </label>
          );
        })}
      </div>
      {manager && (
        <>
          <p className="mt-2 text-xs text-[var(--muted)]">{t("plan.hostLimit")}</p>
          <div className={`mt-3 rounded-[var(--r-md)] border transition-colors ${selected === "manager" ? "border-[var(--line-strong)] bg-white/[0.07] shadow-[var(--edge)]" : "border-[var(--line)] hover:border-[var(--line-strong)]"}`}>
            <label className="flex cursor-pointer items-center justify-between gap-3 p-3">
              <input type="radio" name={name} value="manager" checked={selected === "manager"} onChange={() => pick("manager")} className="sr-only" />
              <span>
                <span className="block text-sm font-medium">{t("plan.manager.name")}</span>
                <span className="text-xs text-[var(--muted)]">{t("plan.manager.for", { min: manager.min })}</span>
              </span>
              <span className="text-end">
                <span className="block text-lg font-semibold tabular-nums tracking-tight">{manager.label}</span>
                <span className="text-[11px] text-[var(--muted)]">{t("plan.manager.per")}</span>
              </span>
            </label>
            {selected === "manager" && <PropertyCount manager={manager} value={properties} onChange={(v) => { setOwnCount(v); onCount?.(v); }} className="border-t border-[var(--line)] p-3" />}
          </div>
        </>
      )}
    </fieldset>
  );
}

/** "How many properties?" with the monthly total underneath. */
export function PropertyCount({ manager, value, onChange, min = manager.min, className = "" }: { manager: ManagerOption; value: string; onChange: (v: string) => void; min?: number; className?: string }) {
  const t = useT();
  const n = Number(value);
  const ok = Number.isInteger(n) && n >= min && n <= manager.max;
  return (
    <div className={className}>
      <label className="flex items-center justify-between gap-3 text-sm">
        {t("plan.manager.count")}
        <input type="number" inputMode="numeric" name="properties" min={min} max={manager.max} step={1} required value={value} onChange={(e) => onChange(e.target.value)} className="input w-24 text-end tabular-nums" />
      </label>
      <p role="status" className="mt-2 text-sm text-[var(--muted)]">
        {ok ? t("plan.manager.total", { amount: managerTotal(manager, n, t.locale), count: n }) : t("err.propertyCount", { min, max: manager.max })}
      </p>
    </div>
  );
}
