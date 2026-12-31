import { redirect } from "next/navigation";
import { trialDaysFor } from "@/lib/partners";
import AuthShell from "@/components/AuthShell";
import PayBadges from "@/components/PayBadges";
import PlanPicker from "@/components/PlanPicker";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { isSubscribed, paymentFailed, requireHost, subscriptionEnded } from "@/lib/auth";
import { listProperties } from "@/lib/store";
import { ownProperties } from "@/lib/rooms";
import { confirmSubscriptionCheckout, refreshSubscription, settleDemoSubscription } from "@/lib/billing";
import { MANAGER_PLAN, TRIAL_DAYS, visitorManagerPrice, visitorPlans } from "@/lib/pricing";
import { logout, openBillingPortal, payFailedInvoice, subscribe } from "../host/account/actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

type SP = Record<string, string | undefined>;

/**
 * The way into the dashboard: an account only works with an active subscription. New hosts land
 * here if they leave the payment page; hosts whose subscription ended are sent here (account closed)
 * until they subscribe again. Their apartments, guests and receipts are kept.
 */
export default async function Subscribe({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  let host = await settleDemoSubscription(await requireHost());
  // Back from Stripe Checkout: check with Stripe (never trust the redirect alone).
  if (sp.session_id) host = await confirmSubscriptionCheckout(host, sp.session_id);
  // A failed charge: check Stripe again, so a host who just paid gets straight back in.
  if (paymentFailed(host)) host = await refreshSubscription(host);
  if (isSubscribed(host)) redirect(sp.session_id ? "/host/account?subscribed=1" : "/host");

  const { t, locale } = await getI18n();
  if (paymentFailed(host)) {
    return (
      <AuthShell title={t("gate.failedTitle")} subtitle={t("gate.failedSub")}>
        <p className="mb-5 text-sm text-[var(--muted)]">{t("gate.failedText")}</p>
        <form action={payFailedInvoice}>
          <button className="btn btn-primary btn-lg w-full">{t("gate.payNow")}</button>
        </form>
        <p className="mt-3 text-center text-xs text-[var(--muted)]">{t("gate.failedBack")}</p>
        <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-5 text-center text-sm">
          <form action={openBillingPortal}>
            <button className="text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">{t("account.cardInvoices")}</button>
          </form>
          <p className="text-xs text-[var(--muted)]">{t("gate.signedInAs", { email: host.email })}</p>
          <form action={logout}>
            <button className="text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">{t("nav.logout")}</button>
          </form>
        </div>
      </AuthShell>
    );
  }
  const ended = subscriptionEnded(host);
  const first = host.name.split(/\s+/)[0] || host.name;
  const plans = (await visitorPlans(locale)).map(({ id, months, label, perMonthLabel, savePct }) => ({ id, months, label, perMonthLabel, savePct }));
  const manager = { ...(await visitorManagerPrice(locale)), min: MANAGER_PLAN.min, max: MANAGER_PLAN.max };
  const owned = ownProperties(await listProperties(host.id)).length;
  const endedOn = host.subscription.currentPeriodEnd ? date(host.subscription.currentPeriodEnd, locale, { day: "numeric", month: "long", year: "numeric" }) : "";

  return (
    <AuthShell
      title={ended ? t("gate.endedTitle") : t("gate.newTitle", { name: first })}
      subtitle={ended ? (endedOn ? t("gate.endedOn", { date: endedOn }) : t("gate.endedSub")) : t("gate.newSub")}
    >
      {sp.cancelled && <p className="note mb-4 text-sm">{t("gate.cancelled")}</p>}
      {sp.badCount && <p className="note note-danger mb-4 text-sm">{t("err.propertyCount", { min: MANAGER_PLAN.min, max: MANAGER_PLAN.max })}</p>}
      {sp.tooFew && <p className="note note-danger mb-4 text-sm">{t("err.propertyTooFew", { count: Math.max(owned, MANAGER_PLAN.min) })}</p>}
      {sp.session_id && <p className="note mb-4 text-sm">{t("gate.confirming")}</p>}
      {ended && <p className="mb-5 text-sm text-[var(--muted)]">{t("gate.endedText")}</p>}

      <form action={subscribe} className="space-y-4">
        <PlanPicker plans={plans} defaultValue={sp.plan ?? host.subscription.plan} manager={manager} defaultCount={Math.max(owned, host.subscription.plan ? (host.subscription.propertyLimit ?? 0) : 0, MANAGER_PLAN.min)} />
        <button className="btn btn-primary btn-lg w-full">{t(ended ? "gate.again" : host.subscription.trialUsed ? "gate.continue" : "gate.startTrial")}</button>
        {!ended && !host.subscription.trialUsed && <p className="text-center text-xs text-[var(--muted)]">{trialDaysFor(host.signupFrom) > TRIAL_DAYS ? t("gate.trialNotePartner") : t("gate.trialNote")}</p>}
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <PayBadges />
        <span className="text-xs text-[var(--muted)]">{t("sub.methods")}</span>
      </div>

      <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-5 text-center text-sm">
        {ended && host.subscription.stripeCustomerId && (
          <form action={openBillingPortal}>
            <button className="text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">{t("account.cardInvoices")}</button>
          </form>
        )}
        <p className="text-xs text-[var(--muted)]">{t("gate.signedInAs", { email: host.email })}</p>
        <form action={logout}>
          <button className="text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">{t("nav.logout")}</button>
        </form>
      </div>
    </AuthShell>
  );
}
