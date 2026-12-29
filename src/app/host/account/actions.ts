"use server";

import { stripe } from "@/lib/config";
import { connectClientId } from "@/lib/stripeConnect";

import { sealSecret } from "@/lib/stripeHook";
import { revalidatePath } from "next/cache";
import type { SaveResult } from "../payment-methods/MethodsForm";
import { redirect } from "next/navigation";
import { endSession, requireHost, setPassword, startSession, verifyPassword } from "@/lib/auth";
import { getI18n } from "@/i18n/server";
import type { PasswordResult } from "./ChangePasswordForm";
import { billingPortalUrl, cancelSubscription, quoteManagerChange, resumeSubscription, setManagerProperties, startSubscription, unpaidInvoiceUrl } from "@/lib/billing";
import { formatPlan, isPlanChoice, MANAGER_PLAN, parsePropertyCount } from "@/lib/pricing";
import { storePaymentMethods } from "@/lib/methodsForm";
import { updateProfile } from "@/lib/hostOps";
import { updateHost } from "@/lib/store";

export async function subscribe(form: FormData) {
  const host = await requireHost();
  const plan = form.get("plan");
  const choice = isPlanChoice(plan) ? plan : "monthly";
  const properties = parsePropertyCount(form.get("properties"));
  if (choice === MANAGER_PLAN.id && !properties) redirect(`/subscribe?plan=${MANAGER_PLAN.id}&badCount=1`);
  redirect(await startSubscription(host, choice, properties ?? undefined));
}

export type PlanQuote = { due?: string; at?: number; error?: boolean };

/** What the saved card is charged now for this many properties (`due` is left out when nothing is). */
export async function quoteProperties(count: number): Promise<PlanQuote> {
  const host = await requireHost();
  const properties = parsePropertyCount(String(count));
  if (!properties) return { error: true };
  try {
    const quote = await quoteManagerChange(host, properties);
    if (!quote) return {};
    const { locale } = await getI18n();
    return { due: quote.amount > 0 ? formatPlan(quote.currency, quote.amount, locale) : undefined, at: quote.at };
  } catch (err) {
    console.error("[billing] could not work out the plan change", err);
    return { error: true };
  }
}

/** Switch to the manager plan, or change how many properties it covers. */
export async function changeProperties(form: FormData) {
  const host = await requireHost();
  const properties = parsePropertyCount(form.get("properties"));
  const at = Number(form.get("at")) || undefined; // when the amount they agreed to was worked out
  const result = await (async () => {
    if (!properties) return "tooFew" as const;
    try {
      return await setManagerProperties(host, properties, at);
    } catch (err) {
      console.error("[billing] could not change the plan", err);
      return "unavailable" as const;
    }
  })();
  revalidatePath("/host", "layout");
  // Back to the page the change was made on.
  const back = form.get("back");
  const page = back === "dashboard" ? "/host" : back === "properties" ? "/host/properties" : "/host/account";
  const outcome = { ok: "planChanged=1", tooFew: "badCount=1", unavailable: "planFailed=1", stale: "planStale=1", unpaid: `payNeeded=${properties}` }[result];
  redirect(`${page}?${outcome}#${page === "/host/account" ? "subscription" : "manager-plan"}`);
}

export async function cancel() {
  const host = await requireHost();
  await cancelSubscription(host);
  revalidatePath("/host/account");
  redirect("/host/account?cancelled=1");
}

export async function resume() {
  const host = await requireHost();
  await resumeSubscription(host);
  revalidatePath("/host/account");
  redirect("/host/account?resumed=1");
}

/** Failed charge: pay the open invoice on Stripe (falls back to the card & invoices portal). */
export async function payFailedInvoice() {
  const host = await requireHost();
  const url = (await unpaidInvoiceUrl(host)) ?? (await billingPortalUrl(host));
  redirect(url ?? "/subscribe");
}

export async function openBillingPortal() {
  const host = await requireHost();
  const url = await billingPortalUrl(host);
  redirect(url ?? "/host/account");
}

/** How guests pay this host directly. Invalid entries send the host back with the field marked. */
export async function savePaymentMethods(form: FormData): Promise<SaveResult> {
  const host = await requireHost();
  const result = await storePaymentMethods(host, (k) => form.get(k));
  if (result.ok) {
    revalidatePath("/host/payment-methods");
    revalidatePath("/host");
  }
  return result;
}

export async function saveProfile(form: FormData) {
  const host = await requireHost();
  await updateProfile(host, (k) => form.get(k));
  revalidatePath("/host/account");
  redirect("/host/account?saved=1");
}

/** "Change password": needs the current one; this device stays logged in, all others are logged out. */
export async function changePassword(form: FormData): Promise<PasswordResult> {
  const host = await requireHost();
  const { t } = await getI18n();
  const current = String(form.get("current") ?? "");
  const password = String(form.get("password") ?? "");
  if (!verifyPassword(current, host.passwordHash)) return { ok: false, error: t("err.currentPassword") };
  if (password.length < 8) return { ok: false, error: t("err.password") };
  if (password !== String(form.get("confirm") ?? "")) return { ok: false, error: t("reset.mismatch") };
  await setPassword(host, password);
  await startSession(host.id); // new session for this device (old ones no longer match the password)
  return { ok: true };
}

export async function logout() {
  await endSession();
  redirect("/");
}

/** Automatic confirmation: save the signing secret of the host's Stripe webhook (stored encrypted). */
export async function saveStripeHook(form: FormData) {
  const host = await requireHost();
  const secret = String(form.get("whsec") ?? "").replace(/\s+/g, "");
  if (!host.stripeHook || !/^whsec_[A-Za-z0-9+/=_-]{10,}$/.test(secret)) redirect("/host/payment-methods?hookError=1#auto-confirm");
  await updateHost(host.id, { stripeHook: { ...host.stripeHook!, secret: sealSecret(secret), connectedAt: new Date().toISOString(), lastEventAt: undefined, lastResult: undefined } });
  revalidatePath("/host/payment-methods");
  redirect("/host/payment-methods?hookSaved=1#auto-confirm");
}

export async function disconnectStripeHook() {
  const host = await requireHost();
  if (host.stripeHook) await updateHost(host.id, { stripeHook: { id: host.stripeHook.id } });
  revalidatePath("/host/payment-methods");
  redirect("/host/payment-methods#auto-confirm");
}

/** "Connect with Stripe": unlink the host's Stripe account (Stripe stops sending us their events). */
export async function disconnectStripeConnect() {
  const host = await requireHost();
  const acct = host.stripeConnect?.accountId;
  if (acct && stripe() && connectClientId()) await stripe()!.oauth.deauthorize({ client_id: connectClientId(), stripe_user_id: acct }).catch(() => undefined);
  await updateHost(host.id, { stripeConnect: undefined });
  revalidatePath("/host/payment-methods");
  redirect("/host/payment-methods#auto-confirm");
}
