import Icon from "@/components/Icon";
import { getI18n } from "@/i18n/server";
import { isAdmin } from "@/lib/auth";
import { formatPlan, MANAGER_PLAN } from "@/lib/pricing";
import type { Host } from "@/lib/store";
import { changeProperties, payFailedInvoice } from "./account/actions";
import AddProperties from "./AddProperties";

export type PlanResult = { planChanged?: string; badCount?: string; planFailed?: string; planStale?: string; payNeeded?: string };

/** The saved card wasn't charged for a plan change: pay on Stripe's page. Gone once the plan covers what they asked for. */
export async function PlanChangeProblem({ host, result }: { host: Host; result: PlanResult }) {
  const { t } = await getI18n();
  if (result.planStale) return <p className="note note-danger rise mb-5">{t("mplan.stale")}</p>;
  if (!result.payNeeded || (host.subscription.plan === MANAGER_PLAN.id && (host.subscription.propertyLimit ?? 0) >= Number(result.payNeeded))) return null;
  return (
    <form action={payFailedInvoice} className="note note-danger rise mb-5 flex flex-wrap items-center justify-between gap-3">
      <span className="min-w-0 flex-1 basis-64">{t("mplan.unpaid")}</span>
      <button className="btn btn-primary btn-sm">{t("gate.payNow")}</button>
    </form>
  );
}

/** Shown to hosts on the manager plan only: how much of it is used, and adding properties. */
export default async function ManagerPlan({ host, used, back, result }: { host: Host; used: number; back: "dashboard" | "properties"; result: PlanResult }) {
  const { plan, price, propertyLimit: limit, cancelAtPeriodEnd } = host.subscription;
  if (isAdmin(host) || plan !== MANAGER_PLAN.id || !price || !limit) return null;
  const { t, locale } = await getI18n();
  const unit = price.amount / limit; // the price they signed up at
  const manager = { currency: price.currency, unit, label: formatPlan(price.currency, unit, locale), min: MANAGER_PLAN.min, max: MANAGER_PLAN.max };
  return (
    <>
      <PlanChangeProblem host={host} result={result} />
      {result.planChanged && <p className="note note-success rise mb-5"><Icon name="check" size={16} className="mt-0.5" /> {t("account.notice.planChanged")}</p>}
      {(result.badCount || result.planFailed) && <p className="note note-danger rise mb-5">{result.planFailed ? t("account.notice.planFailed") : t("err.propertyCount", { min: Math.max(used, MANAGER_PLAN.min), max: MANAGER_PLAN.max })}</p>}
      {/* A new key after each change starts the form afresh with the new numbers. */}
      <AddProperties key={limit} action={changeProperties} manager={manager} used={used} limit={limit} back={back} cancelling={!!cancelAtPeriodEnd} className="mb-8" />
    </>
  );
}
