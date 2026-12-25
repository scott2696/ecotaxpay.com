"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { PropertyCount, type ManagerOption } from "@/components/PlanPicker";
import { useT } from "@/i18n/client";
import { usePlanQuote } from "../usePlanQuote";

/** Switch to the manager plan, or change how many properties it covers, with the new monthly total and what is charged now. */
export default function ManagerForm({ action, manager, min, initial, label }: { action: (form: FormData) => Promise<void>; manager: ManagerOption; min: number; initial: number; label: string }) {
  const t = useT();
  const [value, setValue] = useState(String(initial));
  const n = Number(value);
  const ok = Number.isInteger(n) && n >= min && n <= manager.max;
  const quote = usePlanQuote(ok ? n : null);
  return (
    <form action={action} className="mt-3 space-y-3">
      <PropertyCount manager={manager} value={value} onChange={setValue} min={min} />
      <input type="hidden" name="at" value={quote.at ?? ""} />
      {ok && quote.due && <p role="status" className="text-sm">{t("mplan.dueNow", { amount: quote.due })}</p>}
      {ok && quote.failed && <p role="alert" className="text-sm">{t("account.notice.planFailed")}</p>}
      <Submit disabled={!ok || !quote.ready}>{quote.due ? t("mplan.payUpdate", { amount: quote.due }) : label}</Submit>
    </form>
  );
}

function Submit({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-secondary" disabled={disabled || pending}>{children}</button>;
}
