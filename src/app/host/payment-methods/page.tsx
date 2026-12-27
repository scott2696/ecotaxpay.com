import Icon from "@/components/Icon";
import PageHeader, { PageBody } from "@/components/PageHeader";
import SectionHead from "@/components/SectionHead";
import CopyText from "@/components/CopyText";
import PayBadges, { BRAND_NAMES, CARD_BRANDS, MethodLogo } from "@/components/PayBadges";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { requireHost } from "@/lib/auth";
import { site } from "@/lib/config";
import { activeMethods, METHOD_ORDER, methodTitle, PHONE_APP_NAMES, PHONE_APPS } from "@/lib/payMethods";
import { updateHost, type CardBrandId } from "@/lib/store";
import { connectAvailable } from "@/lib/stripeConnect";
import { newHookId } from "@/lib/stripeHook";
import { disconnectStripeConnect, disconnectStripeHook, savePaymentMethods, saveStripeHook } from "../account/actions";
import CardWalletTip from "./CardWalletTip";
import MethodsForm from "./MethodsForm";

/** Opens the host's own Stripe on "Add event destination" with the two payment events already ticked. */
const STRIPE_HOOK_LINK = "https://dashboard.stripe.com/workbench/webhooks/create?events=checkout.session.completed%2Ccheckout.session.async_payment_succeeded";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("nav.methods") };
}

/** How guests pay this host: their methods, automatic Stripe confirmation and the bank connection. */
export default async function PaymentMethodsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const host = await requireHost();
  const pm = host.paymentMethods ?? {};
  const methodsOn = activeMethods(host.paymentMethods).length > 0;
  const { t, locale } = await getI18n();
  const fmt = (iso: string) => date(iso, locale, { day: "numeric", month: "long", year: "numeric" });
  // Automatic confirmation: each host gets a private webhook address for their own Stripe account.
  let hook = host.stripeHook;
  if (!hook) {
    hook = { id: newHookId() };
    await updateHost(host.id, { stripeHook: hook });
  }
  const hookUrl = `${site.baseUrl}/api/hooks/stripe/${hook.id}`;
  const conn = host.stripeConnect;

  return (
    <PageBody>
      <PageHeader title={t("nav.methods")} />
      <div className="space-y-6">
      <section id="methods" className="panel panel-pad scroll-mt-8">
        <SectionHead
          icon="wallet"
          title={t("methods.title")}
          sub={t("methods.intro")}
          aside={<span className={`pill ${methodsOn ? "pill-success" : "pill-warning"}`}>{methodsOn ? t("methods.badge.on") : t("methods.badge.off")}</span>}
        />
        <MethodsForm
          action={savePaymentMethods}
          labels={{
            save: t("methods.save"),
            saving: t("common.wait"),
            saved: t("methods.saved"),
            invalid: t("methods.invalid"),
            failed: t("methods.failed"),
            reloadKeep: t("methods.reloadKeep"),
            restored: t("methods.restored"),
            savedList: t("methods.savedList"),
            noneSaved: t("methods.noneSaved"),
            guestsSee: t("methods.guestsSee"),
          }}
          methodNames={Object.fromEntries(METHOD_ORDER.map((id) => [id, methodTitle(id, t)]))}
        >
          <Method saveLabel={t("upcoming.saveName")} name="cardOn" logo="card" on={!!pm.card} title={t("method.card")} badges>
            <p className="text-sm text-[var(--muted)] sm:col-span-2">{t("methods.cardHint")}</p>
            <CardWalletTip hasLink={!!pm.card?.url} />
            <Input name="cardProvider" label={t("methods.cardProvider")} value={pm.card?.provider} placeholder="SumUp, Square, Viva Wallet, myPOS, Stripe…" />
            <Input name="cardUrl" label={t("methods.linkUrl")} value={pm.card?.url} placeholder="https://pay.sumup.com/…" />
            <Brands prefix="card" selected={pm.card?.brands} legend={t("methods.brands")} />
          </Method>
          <Method saveLabel={t("upcoming.saveName")} name="bankOn" logo="bank" on={!!pm.bank} title={t("method.bank")}>
            <p className="text-sm text-[var(--muted)] sm:col-span-2">{t("methods.bankHint")}</p>
            <Input name="holder" label={t("methods.holder")} value={pm.bank?.holder} />
            <Input name="holderAddress" label={t("methods.holderAddress")} value={pm.bank?.holderAddress} placeholder={t("methods.townCountryPh")} />
            {/* Account format: IBAN (Europe and most countries), UK sort code, or US routing number. */}
            <div className="group/bank grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className="mb-1.5 text-sm">{t("methods.accountType")}</legend>
                <div className="flex flex-wrap gap-2">
                  {([["iban", t("methods.type.iban")], ["uk", t("methods.type.uk")], ["us", t("methods.type.us")]] as const).map(([v, label]) => (
                    <label key={v} className="flex h-9 cursor-pointer items-center gap-2 rounded-[var(--r-sm)] border border-[var(--line)] px-3 text-sm transition-colors hover:border-[var(--line-strong)] has-[:checked]:border-[var(--line-strong)] has-[:checked]:bg-white/[0.05]">
                      <input type="radio" id={`bt-${v}`} name="bankType" value={v} defaultChecked={(pm.bank?.accountType ?? "iban") === v} className="accent-[var(--accent)]" />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="hidden sm:col-span-2 group-has-[#bt-iban:checked]/bank:block">
                <Input name="iban" label="IBAN" value={pm.bank?.iban} placeholder="MT84 MALT 0110 0001 2345 MTLC AST0 01S" mono />
              </div>
              <div className="hidden group-has-[#bt-uk:checked]/bank:block">
                <Input name="sortCode" label={t("methods.sortCode")} value={pm.bank?.sortCode} placeholder="12-34-56" mono />
              </div>
              <div className="hidden group-has-[#bt-us:checked]/bank:block">
                <Input name="routingNumber" label={t("methods.routing")} value={pm.bank?.routingNumber} placeholder="021000021" mono />
              </div>
              <div className="hidden group-has-[#bt-uk:checked]/bank:block group-has-[#bt-us:checked]/bank:block">
                <Input name="accountNumber" label={t("methods.accountNumber")} value={pm.bank?.accountNumber} placeholder="12345678" mono />
              </div>
            </div>
            <Input name="bic" label="BIC / SWIFT" value={pm.bank?.bic} placeholder="VALLMTMT" mono />
            <Input name="bankName" label={t("methods.bankName")} value={pm.bank?.bankName} placeholder="Bank of Valletta" />
            <div className="sm:col-span-2">
              <Input name="bankAddress" label={t("methods.bankAddress")} value={pm.bank?.bankAddress} placeholder={t("methods.bankAddressPh")} />
            </div>
          </Method>
          <Method saveLabel={t("upcoming.saveName")} name="revolutOn" logo="revolut" on={!!pm.revolut} title={t("method.revolut")}>
            <Input name="revolut" label={t("methods.revtag")} value={pm.revolut ? `@${pm.revolut}` : ""} placeholder="@yourname" />
          </Method>
          <Method saveLabel={t("upcoming.saveName")} name="paypalOn" logo="paypal" on={!!pm.paypal} title={t("method.paypal")}>
            <Input name="paypal" label={t("methods.paypalMe")} value={pm.paypal ? `paypal.me/${pm.paypal}` : ""} placeholder="paypal.me/yourname" />
          </Method>
          <Method saveLabel={t("upcoming.saveName")} name="wiseOn" logo="wise" on={!!pm.wise} title={t("method.wise")}>
            <Input name="wise" label={t("methods.wiseLink")} value={pm.wise} placeholder="https://wise.com/pay/me/yourname" />
          </Method>
          {PHONE_APPS.map((app) => (
            <Method saveLabel={t("upcoming.saveName")} key={app} name={`${app}On`} logo={app} on={!!pm[app]} title={PHONE_APP_NAMES[app]}>
              <Input name={app} label={app === "wero" ? t("methods.phoneOrEmail") : t("methods.phone")} value={pm[app]} placeholder={app === "wero" ? "+356 7900 0000 / you@example.com" : "+34 612 345 678"} />
            </Method>
          ))}
          <Method saveLabel={t("upcoming.saveName")} name="linkOn" logo="link" on={!!pm.link} title={t("method.link")}>
            <Input name="linkLabel" label={t("methods.linkLabel")} value={pm.link?.label} placeholder="SumUp, Satispay, …" />
            <Input name="linkUrl" label={t("methods.linkUrl")} value={pm.link?.url} placeholder="https://…" />
          </Method>
          <label className="block">
            <span className="label">{t("methods.note")} <span className="text-[var(--muted)]">{t("common.optional")}</span></span>
            <textarea name="note" className="input min-h-20" defaultValue={pm.note ?? ""} maxLength={500} placeholder={t("methods.notePlaceholder")} />
          </label>
        </MethodsForm>
        <p className="mt-4 flex gap-2 text-xs text-[var(--muted)]"><Icon name="info" size={13} className="mt-px" /> {t("methods.howItWorks")}</p>
      </section>

      <section id="bank-connection" className="panel panel-pad scroll-mt-8">
        <SectionHead
          icon="bank"
          title={t("bankLink.title")}
          sub={t("bankLink.sub")}
          aside={<span className="pill pill-neutral">{t("bankLink.soon")}</span>}
        />
        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-[var(--muted)]" /> {t("bankLink.point1")}</li>
          <li className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-[var(--muted)]" /> {t("bankLink.point2")}</li>
          <li className="flex gap-2"><Icon name="lock" size={15} className="mt-0.5 shrink-0 text-[var(--muted)]" /> {t("bankLink.point3")}</li>
        </ul>
        <p className="note mt-4 text-sm"><Icon name="info" size={15} className="mt-0.5 shrink-0" /> {t("bankLink.meanwhile")}</p>
      </section>

      <section id="auto-confirm" className="panel panel-pad scroll-mt-8">
        <SectionHead
          icon="zap"
          title={t("hook.title")}
          sub={t("hook.sub")}
          aside={<span className={`pill ${hook?.secret || conn ? "pill-success" : "pill-neutral"}`}>{hook?.secret || conn ? t("hook.on") : t("hook.off")}</span>}
        />
        {sp.hookSaved && <p className="note note-success mt-4">{t("hook.saved")}</p>}
        {sp.hookError && <p className="note note-danger mt-4">{t("hook.invalid")}</p>}
        {sp.stripeConnect === "ok" && <p className="note note-success mt-4">{t("hook.saved")}</p>}
        {sp.stripeConnect === "error" && <p className="note note-danger mt-4">{t("connect.error")}</p>}
        {sp.stripeConnect === "taken" && <p className="note note-danger mt-4">{t("connect.taken")}</p>}
        {conn ? (
          <div className="mt-4 space-y-3 text-sm">
            <p className="flex items-center gap-2 font-medium"><Icon name="check" size={15} /> {t("connect.linked", { name: conn.name || conn.accountId })}</p>
            <p className="text-[var(--muted)]">
              {conn.lastEventAt ? t("hook.lastEvent", { date: fmt(conn.lastEventAt), result: conn.lastResult ?? "" }) : t("hook.waiting")}
            </p>
            <form action={disconnectStripeConnect}>
              <button className="btn btn-quiet btn-sm">{t("hook.disconnect")}</button>
            </form>
          </div>
        ) : connectAvailable() && !hook?.secret ? (
          <div className="mt-5">
            <a href="/api/stripe/connect/start" className="btn btn-primary btn-lg">
              <Icon name="zap" size={16} /> {t("connect.button")}
            </a>
            <p className="mt-2 text-xs text-[var(--muted)]">{t("connect.hint")}</p>
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer text-[var(--muted)] underline underline-offset-4">{t("connect.manual")}</summary>
        {hook?.secret ? (
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-[var(--muted)]">
              {hook.lastEventAt ? t("hook.lastEvent", { date: fmt(hook.lastEventAt), result: hook.lastResult ?? "" }) : t("hook.waiting")}
            </p>
            <form action={disconnectStripeHook}>
              <button className="btn btn-quiet btn-sm">{t("hook.disconnect")}</button>
            </form>
          </div>
        ) : (
          <ol className="mt-5 list-decimal space-y-4 ps-5 text-sm">
            <li>
              {t("hook.step1")}
              <a href={STRIPE_HOOK_LINK} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm mt-2 flex w-fit">
                {t("hook.openStripe")} <Icon name="external" size={13} />
              </a>
            </li>
            <li>{t("hook.step2")}<CopyText value={hookUrl} /></li>
            <li>{t("hook.step3")}</li>
            <li>
              {t("hook.step4")}
              <form action={saveStripeHook} className="mt-2 flex flex-wrap gap-2">
                <input name="whsec" className="input max-w-sm flex-1 font-mono text-sm" placeholder="whsec_…" autoComplete="off" spellCheck={false} required />
                <button className="btn btn-primary">{t("hook.connect")}</button>
              </form>
            </li>
          </ol>
        )}
            </details>
          </div>
        ) : (
          <>
        {hook?.secret ? (
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-[var(--muted)]">
              {hook.lastEventAt ? t("hook.lastEvent", { date: fmt(hook.lastEventAt), result: hook.lastResult ?? "" }) : t("hook.waiting")}
            </p>
            <form action={disconnectStripeHook}>
              <button className="btn btn-quiet btn-sm">{t("hook.disconnect")}</button>
            </form>
          </div>
        ) : (
          <ol className="mt-5 list-decimal space-y-4 ps-5 text-sm">
            <li>
              {t("hook.step1")}
              <a href={STRIPE_HOOK_LINK} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm mt-2 flex w-fit">
                {t("hook.openStripe")} <Icon name="external" size={13} />
              </a>
            </li>
            <li>{t("hook.step2")}<CopyText value={hookUrl} /></li>
            <li>{t("hook.step3")}</li>
            <li>
              {t("hook.step4")}
              <form action={saveStripeHook} className="mt-2 flex flex-wrap gap-2">
                <input name="whsec" className="input max-w-sm flex-1 font-mono text-sm" placeholder="whsec_…" autoComplete="off" spellCheck={false} required />
                <button className="btn btn-primary">{t("hook.connect")}</button>
              </form>
            </li>
          </ol>
        )}
          </>
        )}
        <p className="mt-4 flex gap-2 text-xs text-[var(--muted)]"><Icon name="shield" size={13} className="mt-px" /> {t("hook.safety")}</p>
      </section>
      </div>
    </PageBody>
  );
}

/** One payment method: a checkbox that reveals its fields (no JS needed). */
function Method({ name, logo, on, title, badges, saveLabel, children }: { name: string; logo: string; on: boolean; title: string; badges?: boolean; saveLabel: string; children: React.ReactNode }) {
  const savedLabel = on ? <SavedChip /> : null;
  return (
    <div className="group rounded-[var(--r-lg)] border border-[var(--line)] bg-white/[0.012] p-4 transition-colors hover:border-[var(--line-strong)] has-[.method-toggle:checked]:border-[var(--line-strong)] has-[.method-toggle:checked]:bg-white/[0.03] has-[.method-toggle:checked]:shadow-[var(--edge)]">
      <label className="flex cursor-pointer flex-wrap items-center gap-3 font-medium">
        <input type="checkbox" name={name} defaultChecked={on} className="method-toggle h-4 w-4 accent-[var(--accent)]" />
        <MethodLogo id={logo} />
        {title}
        {savedLabel}
        {badges && <PayBadges className="ms-auto" />}
      </label>
      <div className="mt-4 hidden grid-cols-1 gap-4 border-t border-[var(--line)] pt-4 group-has-[.method-toggle:checked]:grid sm:grid-cols-2">
        {children}
        <div className="flex justify-end sm:col-span-2">
          <button className="btn btn-secondary btn-sm">{saveLabel}</button>
        </div>
      </div>
    </div>
  );
}

/** Which cards / wallets the host's provider accepts (defaults to Visa, Mastercard, Apple Pay, Google Pay). */
function Brands({ prefix, selected, legend }: { prefix: string; selected?: CardBrandId[]; legend: string }) {
  const on = new Set(selected ?? ["visa", "mastercard", "applepay", "googlepay"]);
  return (
    <fieldset className="sm:col-span-2">
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {CARD_BRANDS.map((b) => (
          <label key={b} className="flex cursor-pointer items-center gap-2 rounded-[var(--r-sm)] border border-[var(--line)] px-2.5 py-1.5 text-sm transition-colors hover:border-[var(--line-strong)] has-[:checked]:border-[var(--line-strong)] has-[:checked]:bg-white/[0.05]">
            <input type="checkbox" name={`${prefix}_${b}`} defaultChecked={on.has(b)} className="accent-[var(--accent)]" />
            <PayBadges brands={[b]} />
            <span className="sr-only">{BRAND_NAMES[b]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Input({ name, label, value, placeholder, mono }: { name: string; label: string; value?: string; placeholder?: string; mono?: boolean }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} className={`input ${mono ? "font-mono text-sm" : ""}`} defaultValue={value ?? ""} placeholder={placeholder} />
    </label>
  );
}

/** Shown on a payment method that is stored on the account (re-rendered after each save). */
async function SavedChip() {
  const { t } = await getI18n();
  return <span className="pill pill-success">{t("methods.savedChip")}</span>;
}
