import CancelGuide from "@/components/CancelGuide";
import Icon from "@/components/Icon";
import SectionHead from "@/components/SectionHead";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { getI18n } from "@/i18n/server";
import { date, type T } from "@/i18n/translate";
import { isAdmin, isSubscribed, propertyLimit, requireHost } from "@/lib/auth";
import { confirmSubscriptionCheckout, settleDemoSubscription } from "@/lib/billing";
import PayBadges from "@/components/PayBadges";
import { formatPlan, HOST_PROPERTY_LIMIT, MANAGER_PLAN, managerPriceIn, visitorManagerPrice, visitorPlans } from "@/lib/pricing";
import PlanPicker from "@/components/PlanPicker";
import { cancel, changePassword, changeProperties, openBillingPortal, resume, saveProfile, subscribe } from "./actions";
import SupportChat from "@/components/SupportChat";

import { listProperties } from "@/lib/store";
import ManagerForm from "./ManagerForm";
import { PlanChangeProblem } from "../ManagerPlan";
import { ownProperties } from "@/lib/rooms";
import { isDemoMode, site } from "@/lib/config";
import ChangePasswordForm from "./ChangePasswordForm";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("nav.account") };
}

type SP = Record<string, string | undefined>;

export default async function Account({ searchParams }: { searchParams: Promise<SP> }) {
  const sp0 = await searchParams;
  let host = await settleDemoSubscription(await requireHost());
  // Back from Stripe Checkout: activate straight away (the webhook will confirm the same thing).
  if (sp0.session_id) host = await confirmSubscriptionCheckout(host, sp0.session_id);
  const { t, locale, plan } = await getI18n();
  const sp = await searchParams;
  const sub = host.subscription;
  const admin = isAdmin(host);
  const active = isSubscribed(host);
  // Subscribers see the price they signed up at; everyone else today's price in their currency.
  const price = sub.price && active ? formatPlan(sub.price.currency, sub.price.amount, locale) : plan.label;
  const months = sub.price?.months ?? 1;
  const periodLabel = t(months === 12 ? "plan.per.year" : months > 1 ? "plan.per.months" : "plan.per.month", { count: months });
  const plans = (await visitorPlans(locale)).map(({ id, months: m, label, perMonthLabel, savePct }) => ({ id, months: m, label, perMonthLabel, savePct }));
  // Manager plan: subscribers keep the currency (and, once on the plan, the price per property) they signed up with.
  const limit = propertyLimit(host);
  const onManager = sub.plan === MANAGER_PLAN.id && !!sub.price && !!sub.propertyLimit;
  const unit = onManager && active
    ? { currency: sub.price!.currency, unit: sub.price!.amount / sub.propertyLimit!, label: formatPlan(sub.price!.currency, sub.price!.amount / sub.propertyLimit!, locale) }
    : active && sub.price ? await managerPriceIn(sub.price.currency, locale) : await visitorManagerPrice(locale);
  const manager = { currency: unit.currency, unit: unit.unit, label: unit.label, min: MANAGER_PLAN.min, max: MANAGER_PLAN.max };
  const owned = ownProperties(await listProperties(host.id)).length;
  const fmt = (iso?: string) => (iso ? date(iso, locale, { day: "numeric", month: "long", year: "numeric" }) : "-");

  const notice =
    sp.welcome ? t("account.notice.welcome") :
    sp.subscribed ? t("account.notice.subscribed") :
    sp.cancelled ? t("account.notice.cancelled", { date: fmt(sub.currentPeriodEnd) }) :
    sp.planChanged ? t("account.notice.planChanged") :
    sp.resumed ? t("account.notice.resumed") :
    sp.saved ? t("account.notice.saved") :
    sp.cancelled_checkout ? t("account.notice.checkoutCancelled") :
    sp.passwordChanged ? t("account.notice.passwordChanged") : null;

  return (
    <PageBody>
      <PageHeader title={t("nav.account")} description={host.email} actions={<SupportChat email={site.supportEmail} className="w-56 lg:hidden" />} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <nav aria-label={t("nav.account")} className="hidden lg:block">
        <ul className="sticky top-8 space-y-0.5 text-sm">
          <li className="eyebrow mb-2 px-3">{t("account.onThisPage")}</li>
          {([
            ["#subscription", "account.subscription", "card"],
            ["#cancel", "account.howToCancel", "info"],
            ["#details", "account.details", "user"],
            ["#password", "account.password", "lock"],
          ] as const).map(([href, key, icon]) => (
            <li key={href}>
              <a href={href} className="flex h-9 items-center gap-2.5 rounded-[var(--r-md)] px-3 text-[var(--muted)] transition-colors hover:bg-white/[0.035] hover:text-[var(--ink)]">
                <Icon name={icon} size={15} /> {t(key)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 space-y-6">
      <PlanChangeProblem host={host} result={sp} />
      {(sp.badCount || sp.planFailed) && <p className="note note-danger rise">{sp.planFailed ? t("account.notice.planFailed") : t("err.propertyCount", { min: Math.max(owned, MANAGER_PLAN.min), max: MANAGER_PLAN.max })}</p>}
      {sp.planFull && limit !== null && owned >= limit && <p className="note rise">{t("err.propertyLimit", { limit })}</p>}
      {notice && <p className="note note-success rise"><Icon name="check" size={16} className="mt-0.5" /> {notice}</p>}

      <section id="subscription" className="panel panel-pad scroll-mt-8">
        <SectionHead icon="card" title={t("account.subscription")} />
        {admin ? (
          <div className="mt-4">
            <span className="pill pill-success">{t("account.badge.admin")}</span>
            <p className="mt-2 text-sm text-[var(--muted)]">{t("account.adminText")}</p>
            {/* Owner only: who has signed up and who actually pays */}
            <a href="/host/admin" className="btn btn-primary mt-4">Subscribers →</a>
          </div>
        ) : (
        <>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-1.5"><span className="amount-hero text-[2rem]">{price}</span><span className="text-sm text-[var(--muted)]">/ {active ? periodLabel : t("home.month")}</span></div>
            <div className="mt-1 text-sm">
              {t("account.status")} <StatusBadge t={t} status={sub.status} cancelling={!!sub.cancelAtPeriodEnd} />
            </div>
            {active && !sub.cancelAtPeriodEnd && <div className="mt-1 text-sm text-[var(--muted)]">{t("account.nextCharge", { amount: price, date: fmt(sub.currentPeriodEnd) })}</div>}
            {active && sub.cancelAtPeriodEnd && <div className="mt-1 text-sm text-[var(--muted)]">{t("account.accessUntil", { date: fmt(sub.currentPeriodEnd) })}</div>}
            {sub.status === "past_due" && <div className="mt-1 text-sm text-red-300">{t("account.paymentFailed")}</div>}
          </div>
          <div className="flex flex-wrap gap-2">

            {active && sub.cancelAtPeriodEnd && (
              <form action={resume}>
                <button className="btn btn-primary btn-lg">{t("account.keep")}</button>
              </form>
            )}
            {active && !sub.cancelAtPeriodEnd && <CancelButton t={t} />}
            {active && !sub.demo && sub.stripeCustomerId && (
              <form action={openBillingPortal}>
                <button className="btn btn-secondary btn-lg">{t("account.cardInvoices")}</button>
              </form>
            )}
          </div>
        </div>
        {!active && (
          <form id="subscribe" action={subscribe} className="mt-5 max-w-md scroll-mt-24 space-y-4">
            <PlanPicker plans={plans} defaultValue={sp.plan ?? sub.plan} manager={manager} defaultCount={Math.max(owned, sub.plan ? (sub.propertyLimit ?? 0) : 0, MANAGER_PLAN.min)} />
            <button className="btn btn-primary btn-lg w-full">{t("account.subscribeFor")}</button>
          </form>
        )}
        {active && limit !== null && !sub.cancelAtPeriodEnd && (
          <div className="mt-6 max-w-md border-t border-[var(--line)] pt-5">
            <h3 className="font-medium">{onManager ? t("account.manager.changeTitle") : t("account.manager.title", { limit: HOST_PROPERTY_LIMIT })}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{onManager ? t("props.used", { count: owned, limit }) : t("account.manager.switchText", { managerPrice: unit.label })}</p>
            <ManagerForm action={changeProperties} manager={manager} min={Math.max(owned, MANAGER_PLAN.min)} initial={onManager ? limit : Math.max(owned + 1, MANAGER_PLAN.min)} label={t(onManager ? "account.manager.update" : "account.manager.switch")} />
            <p className="mt-3 text-xs text-[var(--muted)]">{t("account.manager.billing")}</p>
          </div>
        )}
        {!active && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PayBadges />
            <span className="text-xs text-[var(--muted)]">{t("sub.methods")}</span>
          </div>
        )}
        </>
        )}
        {!admin && (sub.demo || isDemoMode()) && <p className="note note-info mt-4 text-xs">{t("account.demo")}</p>}

      </section>


      <section id="cancel" className="panel panel-pad scroll-mt-8">
        <SectionHead icon="info" title={t("account.howToCancel")} />
        <div className="mt-4 text-sm">
          <CancelGuide compact />
        </div>
      </section>

      <section id="details" className="panel panel-pad scroll-mt-8">
        <SectionHead icon="user" title={t("account.details")} sub={t("account.detailsHint")} />
        <form action={saveProfile} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{t("auth.name")}</span>
            <input name="name" className="input" defaultValue={host.name} required />
          </label>
          <label className="block">
            <span className="label">{t("common.email")}</span>
            <input className="input" value={host.email} readOnly />
          </label>
          <label className="block">
            <span className="label">{t("account.business")}</span>
            <input name="businessName" className="input" defaultValue={host.businessName ?? ""} placeholder="Seaview Rentals Ltd" />
          </label>
          <label className="block">
            <span className="label">{t("account.taxId")}</span>
            <input name="taxId" className="input" defaultValue={host.taxId ?? ""} />
          </label>
          <label className="block">
            <span className="label">{t("account.guestContact")}</span>
            <input name="guestContact" className="input" defaultValue={host.guestContact ?? ""} placeholder={host.email} />
            <span className="help block">{t("account.guestContactHint")}</span>
          </label>
          <label className="block sm:col-span-2">
            <span className="label">{t("account.guestPolicy")}</span>
            <textarea name="guestPolicy" className="input" defaultValue={host.guestPolicy ?? ""} placeholder={t("account.guestPolicyPh")} maxLength={1500} />
            <span className="help block">{t("account.guestPolicyHint")}</span>
          </label>
          <div className="sm:col-span-2">
            <button className="btn btn-primary">{t("account.save")}</button>
          </div>
        </form>
      </section>

      <section id="password" className="panel panel-pad scroll-mt-8">
        <SectionHead icon="lock" title={t("account.password")} sub={t("account.passwordHint")} />
        <ChangePasswordForm action={changePassword} />
        <p className="mt-4 text-xs text-[var(--muted)]">
          {t("account.forgotHint")}{" "}
          <a href={`/forgot-password?email=${encodeURIComponent(host.email)}`} className="link">{t("auth.forgot")}</a>
        </p>
      </section>
      </div>
      </div>
    </PageBody>
  );
}

function StatusBadge({ t, status, cancelling }: { t: T; status: string; cancelling: boolean }) {
  const [label, cls] =
    cancelling ? [t("account.badge.cancelling"), "pill-warning"] :
    status === "active" || status === "trialing" ? [t("account.badge.active"), "pill-success"] :
    status === "past_due" ? [t("account.badge.failed"), "pill-danger"] :
    status === "canceled" ? [t("account.badge.ended"), "pill-neutral"] :
    [t("account.badge.none"), "pill-neutral"];
  return <span className={`pill ${cls}`}>{label}</span>;
}

/** Two-step cancel (no JS dialogs): open the details, then confirm. */
function CancelButton({ t }: { t: T }) {
  return (
    <details className="relative">
      <summary className="btn btn-secondary btn-lg list-none [&::-webkit-details-marker]:hidden">{t("account.cancel")}</summary>
      <div className="dialog absolute end-0 z-10 mt-2 w-72 p-4 text-sm">
        <p>{t("account.cancelConfirmText")}</p>
        <form action={cancel} className="mt-3">
          <button className="btn btn-danger-solid w-full">{t("account.cancelConfirm")}</button>
        </form>
      </div>
    </details>
  );
}
