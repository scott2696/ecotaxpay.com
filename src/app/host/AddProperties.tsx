"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import Icon from "@/components/Icon";
import { managerTotal, type ManagerOption } from "@/components/PlanPicker";
import { useT } from "@/i18n/client";
import { usePlanQuote } from "./usePlanQuote";

/** Manager plan at a glance: properties used, today's price, and adding more with the new price shown first. */
export default function AddProperties({ action, manager, used, limit, back, cancelling, className = "" }: {
  action: (form: FormData) => Promise<void>; manager: ManagerOption; used: number; limit: number; back: "dashboard" | "properties"; cancelling: boolean; className?: string;
}) {
  const t = useT();
  const full = used >= limit;
  const [open, setOpen] = useState(full);
  const [more, setMore] = useState("1");
  const n = Number(more);
  const max = manager.max - limit;
  const ok = Number.isInteger(n) && n >= 1 && n <= max;
  const quote = usePlanQuote(open && !cancelling && ok ? limit + n : null);
  const amount = (count: number) => managerTotal(manager, count, t.locale);
  return (
    <section id="manager-plan" className={`panel panel-pad scroll-mt-8 ${className}`} aria-labelledby="manager-plan-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="manager-plan-title" className="font-semibold">{t("mplan.title")}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("props.used", { count: used, limit })} · {amount(limit)} / {t("home.month")}</p>
        </div>
        {!cancelling && max > 0 && !open && (
          <button type="button" onClick={() => setOpen(true)} className="btn btn-secondary"><Icon name="plus" size={15} /> {t("mplan.add")}</button>
        )}
      </div>
      {cancelling && <p className="mt-3 text-sm text-[var(--muted)]">{t("mplan.cancelling")} <a href="/host/account#subscription" className="link">{t("nav.account")}</a></p>}
      {open && !cancelling && max > 0 && (
        <form action={action} className="mt-5 max-w-md border-t border-[var(--line)] pt-5">
          <input type="hidden" name="back" value={back} />
          <input type="hidden" name="at" value={quote.at ?? ""} />
          <input type="hidden" name="properties" value={ok ? limit + n : ""} />
          <label className="flex items-center justify-between gap-3 text-sm">
            {t("mplan.howMany")}
            <input type="number" inputMode="numeric" min={1} max={max} step={1} required value={more} onChange={(e) => setMore(e.target.value)} className="input w-24 text-end tabular-nums" />
          </label>
          <p role="status" className="mt-3 text-sm">
            {ok ? t("mplan.newTotal", { count: limit + n, amount: amount(limit + n), extra: amount(n) }) : t("err.propertyCount", { min: 1, max })}
          </p>
          {ok && quote.due && <p role="status" className="mt-1 text-sm font-medium">{t("mplan.dueNow", { amount: quote.due })}</p>}
          {ok && quote.failed && <p role="alert" className="mt-1 text-sm">{t("account.notice.planFailed")}</p>}
          <p className="mt-2 text-xs text-[var(--muted)]">{t("account.manager.billing")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Confirm label={quote.due ? t("mplan.pay", { amount: quote.due }) : t("mplan.confirm")} disabled={!ok || !quote.ready} />
            <button type="button" onClick={() => setOpen(false)} className="btn btn-quiet">{t("mplan.notNow")}</button>
          </div>
        </form>
      )}
    </section>
  );
}

function Confirm({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary" disabled={disabled || pending}>{label}</button>;
}
