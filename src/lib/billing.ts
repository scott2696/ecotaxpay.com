// Host subscription via Stripe Billing: €3/month for up to 3 properties, or the manager plan at a price
// per property (or the equivalent in the host's currency).
// Without a Stripe key (demo mode) it is simulated.
import type Stripe from "stripe";
import { isDemoMode, site, stripe } from "./config";
import { trialDaysFor } from "./partners";
import { formatPlan, fromStripeAmount, HOST_PROPERTY_LIMIT, MANAGER_PLAN, managerPriceIn, visitorManagerPrice, visitorPlan, type ManagerPrice, type Plan, type PlanChoice, type PlanId } from "./pricing";
import { getHostBy, listProperties, updateHost, type Host, type SubscriptionStatus } from "./store";
import { alertOwner, formatAmount, planText } from "./ownerAlerts";
import { ownProperties } from "./rooms";
import { trackEvent } from "./tracker";

const addMonths = (months: number, d = new Date()) => {
  const n = new Date(d);
  n.setUTCMonth(n.getUTCMonth() + months);
  return n.toISOString();
};

/** One Stripe product per kind of plan (fixed ids, so each is created only once). */
const HOST_PRODUCT = {
  id: "ecotaxpay_host_subscription",
  name: `${site.name} host subscription`,
  description: "Tourist-tax payment links, receipts and exports. Billed per period, cancel any time.",
};
const MANAGER_PRODUCT = {
  id: "ecotaxpay_manager_subscription",
  name: `${site.name} property manager plan`,
  description: "Price per property, per month. Tourist-tax payment links, receipts and exports. Cancel any time.",
};
type Product = typeof HOST_PRODUCT;
/** Manager prices are recognised by their lookup key, also when Stripe tells us about a change. */
const MANAGER_KEY = "etp_manager_";
const productReady = new Set<string>();

/** Create the product if needed, and keep its description (shown on the payment page) up to date. */
async function ensureProduct(s: Stripe, p: Product) {
  if (productReady.has(p.id)) return;
  let current: Stripe.Product | null = null;
  try {
    current = await s.products.retrieve(p.id);
  } catch (err) {
    if ((err as { code?: string }).code !== "resource_missing") throw err;
  }
  if (!current) await s.products.create(p);
  else if (current.description !== p.description) await s.products.update(p.id, { description: p.description });
  productReady.add(p.id);
}
const priceCache = new Map<string, string>();

/**
 * The Stripe price for a plan in this currency and amount, created the first time it's needed and
 * found again by its lookup key after that (no new price per sign-up, so reports stay clean).
 */
async function planPrice(s: Stripe, plan: Plan): Promise<string> {
  const { currency, stripeUnitAmount: unitAmount, months, id } = plan;
  return stripePrice(s, {
    key: `etp_host_${id}_${currency.toLowerCase()}_${unitAmount}`, // monthly keeps its original key
    product: HOST_PRODUCT,
    currency,
    unitAmount,
    recurring: months === 12 ? { interval: "year" } : { interval: "month", interval_count: months },
    nickname: `${PERIOD_EN[id]} (${currency.toUpperCase()})`,
  });
}

/** The Stripe price per property on the manager plan (the subscription's quantity is the number of properties). */
async function managerPrice(s: Stripe, p: ManagerPrice): Promise<string> {
  return stripePrice(s, {
    key: `${MANAGER_KEY}${p.currency.toLowerCase()}_${p.stripeUnitAmount}`,
    product: MANAGER_PRODUCT,
    currency: p.currency,
    unitAmount: p.stripeUnitAmount,
    recurring: { interval: "month", interval_count: 1 },
    nickname: `Per property, monthly (${p.currency})`,
  });
}

async function stripePrice(
  s: Stripe,
  { key, product, currency, unitAmount, recurring, nickname }: { key: string; product: Product; currency: string; unitAmount: number; recurring: { interval: "month" | "year"; interval_count?: number }; nickname: string },
): Promise<string> {
  await ensureProduct(s, product);
  const cached = priceCache.get(key);
  if (cached) return cached;
  const found = (await s.prices.list({ lookup_keys: [key], active: true, limit: 1 })).data[0];
  if (found) {
    priceCache.set(key, found.id);
    return found.id;
  }
  const price = await s.prices.create({
    product: product.id,
    currency: currency.toLowerCase(),
    unit_amount: unitAmount,
    recurring,
    lookup_key: key,
    nickname,
  });
  priceCache.set(key, price.id);
  return price.id;
}

const PERIOD_EN: Record<PlanId, string> = { monthly: "Monthly", quarterly: "Every 3 months", semiannual: "Every 6 months", yearly: "Yearly" };
const RENEWS_EN: Record<PlanId, string> = { monthly: "per month, renewing monthly", quarterly: "every 3 months, renewing every 3 months", semiannual: "every 6 months, renewing every 6 months", yearly: "per year, renewing yearly" };

/** What a subscription costs and covers, for either kind of plan, priced in the visitor's currency today. */
async function offerFor(choice: PlanChoice, properties: number) {
  if (choice === MANAGER_PLAN.id) {
    const unit = await visitorManagerPrice("en");
    const amount = Math.round(unit.unit * properties * 100) / 100;
    return {
      price: { currency: unit.currency, amount, months: 1 },
      quantity: properties,
      stripePrice: (s: Stripe) => managerPrice(s, unit),
      charge: `${formatPlan(unit.currency, amount, "en")} per month (${unit.label} for each of ${properties} properties), renewing monthly`,
      covers: "",
      set: { plan: MANAGER_PLAN.id, propertyLimit: properties },
    };
  }
  const plan = await visitorPlan("en", choice);
  return {
    price: { currency: plan.currency, amount: plan.amount, months: plan.months },
    quantity: 1,
    stripePrice: (s: Stripe) => planPrice(s, plan),
    charge: `${plan.label} ${RENEWS_EN[plan.id]}`,
    covers: ` This plan covers up to ${HOST_PROPERTY_LIMIT} properties, with unlimited rooms.`,
    set: { plan: undefined, propertyLimit: HOST_PROPERTY_LIMIT },
  };
}

/**
 * Start a subscription. Returns the URL to send the host to (Stripe Checkout, or straight back in demo mode).
 * `properties`: how many the manager plan should cover (never fewer than the account already has).
 */
export async function startSubscription(host: Host, choice: PlanChoice = "monthly", properties: number = MANAGER_PLAN.min): Promise<string> {
  const existing = ownProperties(await listProperties(host.id)).length;
  // The account has more properties than this plan covers: ask again instead of charging for something else.
  // (Accounts from before the limit, without a propertyLimit, may keep what they have.)
  if (choice === MANAGER_PLAN.id ? properties < existing : host.subscription.propertyLimit !== undefined && existing > HOST_PROPERTY_LIMIT)
    return `/subscribe?plan=${MANAGER_PLAN.id}&tooFew=${existing}`;
  // Priced in the host's local currency at today's ECB rate; Stripe keeps that amount for the subscription.
  const offer = await offerFor(choice, properties);
  const { price } = offer;
  // One free trial per account, for hosts who never had a subscription.
  const trial = !host.subscription.trialUsed && !host.subscription.stripeSubscriptionId;
  // 30 days, or 60 for hosts who signed up through a partner's link.
  const trialDays = trialDaysFor(host.signupFrom);
  if (isDemoMode()) {
    const end = trial ? new Date(Date.now() + trialDays * 86400000).toISOString() : addMonths(price.months);
    await updateHost(host.id, { subscription: { status: trial ? "trialing" : "active", demo: true, currentPeriodEnd: end, cancelAtPeriodEnd: false, price, ...offer.set, trialUsed: true, cardOnFile: true } });
    return "/host/account?subscribed=1";
  }
  const s = stripe()!;
  let customerId = host.subscription.stripeCustomerId;
  if (!customerId) {
    const customer = await s.customers.create({ email: host.email, name: host.businessName || host.name, metadata: { hostId: host.id } });
    customerId = customer.id;
    await updateHost(host.id, { subscription: { stripeCustomerId: customerId } });
  }
  await updateHost(host.id, { subscription: { price } });
  const session = await s.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    // A card is required even for the free trial: Stripe checks it with the bank before the trial starts,
    // so wrong card details never get a host in.
    payment_method_collection: "always",
    client_reference_id: host.id,
    line_items: [{ quantity: offer.quantity, price: await offer.stripePrice(s) }],
    subscription_data: {
      metadata: { hostId: host.id, plan: choice, ...(choice === MANAGER_PLAN.id ? {} : { propertyLimit: String(HOST_PROPERTY_LIMIT) }) },
      // Free trial with the card taken at sign-up: nothing is charged during the trial, then the plan is
      // charged automatically unless the host cancels before the trial ends.
      ...(trial ? { trial_period_days: trialDays } : {}),
    },
    // Proper invoices for business hosts: billing address and (optional) VAT number, saved on the customer.
    billing_address_collection: "auto",
    tax_id_collection: { enabled: true },
    customer_update: { address: "auto", name: "auto" },
    allow_promotion_codes: true,
    // Shown just above Stripe's Pay button.
    custom_text: {
      submit: {
        message: trial
          ? `${trialDays} days free: nothing is charged today. Unless you cancel before the trial ends, your card is then charged ${offer.charge} until you cancel from your Account page.${offer.covers} By continuing you agree to the ${site.name} Terms & Conditions (${site.baseUrl}/terms) and Privacy Policy (${site.baseUrl}/privacy).`
          : `By subscribing you agree to the ${site.name} Terms & Conditions (${site.baseUrl}/terms) and Privacy Policy (${site.baseUrl}/privacy). ${offer.charge} until you cancel from your Account page.${offer.covers}`,
      },
    },
    locale: "auto",
    // Coming back, the session id lets the site confirm the payment with Stripe straight away.
    success_url: `${site.baseUrl}/subscribe?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site.baseUrl}/subscribe?cancelled=1`,
  });
  return session.url!;
}

/** Cancel at the end of the paid month: no further charges, access continues until then. */
export async function cancelSubscription(host: Host) {
  if (host.subscription.demo || isDemoMode()) return updateHost(host.id, { subscription: { cancelAtPeriodEnd: true } });
  if (!host.subscription.stripeSubscriptionId) return null;
  const sub = await stripe()!.subscriptions.update(host.subscription.stripeSubscriptionId, { cancel_at_period_end: true });
  return applySubscription(sub);
}

/** Undo a cancellation before the month ends. */
export async function resumeSubscription(host: Host) {
  if (host.subscription.demo || isDemoMode()) return updateHost(host.id, { subscription: { cancelAtPeriodEnd: false } });
  if (!host.subscription.stripeSubscriptionId) return null;
  const sub = await stripe()!.subscriptions.update(host.subscription.stripeSubscriptionId, { cancel_at_period_end: false });
  return applySubscription(sub);
}

/** How old a quote may be when the host confirms it (seconds): they pay exactly the amount they saw. */
const QUOTE_MAX_AGE = 30 * 60;

/** The Stripe side of a manager plan change: the new item, and whether it costs more right now. */
async function managerChange(s: Stripe, subscriptionId: string, properties: number) {
  const sub = await s.subscriptions.retrieve(subscriptionId);
  const item = sub.items.data[0];
  if (!item) return null;
  const onManager = isManagerPrice(item.price);
  // Already on the manager plan: keep the price they signed up at. Stripe can't change a subscription's currency.
  const price = onManager ? item.price.id : await managerPrice(s, await managerPriceIn(sub.currency.toUpperCase(), "en"));
  return {
    sub,
    items: [{ id: item.id, price, quantity: properties }],
    // Free trials pay nothing until the trial ends, and lowering the number gives a credit instead.
    chargesNow: sub.status === "active" && (!onManager || properties > (item.quantity ?? 0)),
  };
}

const canChangePlan = (cur: Host["subscription"]) => ["active", "trialing"].includes(cur.status) && !cur.cancelAtPeriodEnd;

/**
 * What changing to this many properties charges today: the days left until the next bill, worked out by
 * Stripe. `at` is the moment it was worked out for; pass it to setManagerProperties to charge the same amount.
 * null = nothing is charged now.
 */
export async function quoteManagerChange(host: Host, properties: number): Promise<{ currency: string; amount: number; at: number } | null> {
  const cur = host.subscription;
  const s = stripe();
  if (!s || cur.demo || !cur.stripeSubscriptionId || !canChangePlan(cur)) return null;
  const change = await managerChange(s, cur.stripeSubscriptionId, properties);
  if (!change?.chargesNow) return null;
  const at = Math.floor(Date.now() / 1000);
  const invoice = await s.invoices.createPreview({
    customer: cur.stripeCustomerId,
    subscription: change.sub.id,
    subscription_details: { items: change.items, proration_behavior: "always_invoice", proration_date: at },
  });
  const currency = invoice.currency.toUpperCase();
  return { currency, amount: fromStripeAmount(currency, invoice.amount_due), at };
}

/**
 * Move a running subscription to the manager plan, or change how many properties it covers.
 * Free trial: nothing is charged until it ends. Otherwise more properties are charged to the saved card
 * now, for the days left until the next bill, and only added once that is paid ("unpaid" = the bank
 * said no or wants the host to confirm). Fewer properties give a credit on the next bill.
 * `quotedAt`: from quoteManagerChange. Without a recent one nothing is charged ("stale").
 */
export async function setManagerProperties(host: Host, properties: number, quotedAt?: number): Promise<"ok" | "tooFew" | "unavailable" | "unpaid" | "stale"> {
  const cur = host.subscription;
  if (!canChangePlan(cur)) return "unavailable";
  if (properties < ownProperties(await listProperties(host.id)).length) return "tooFew";
  if (cur.plan === MANAGER_PLAN.id && cur.propertyLimit === properties) return "ok";
  let updated: Host | null;
  if (cur.demo || isDemoMode()) {
    const offer = await offerFor(MANAGER_PLAN.id, properties);
    updated = await updateHost(host.id, { subscription: { ...offer.set, price: offer.price } });
  } else {
    const s = stripe();
    if (!s || !cur.stripeSubscriptionId) return "unavailable";
    const change = await managerChange(s, cur.stripeSubscriptionId, properties);
    if (!change) return "unavailable";
    const { sub, items, chargesNow } = change;
    const metadata = { hostId: host.id, plan: MANAGER_PLAN.id, propertyLimit: "" };
    if (chargesNow) {
      const now = Math.floor(Date.now() / 1000);
      if (!quotedAt || quotedAt > now || quotedAt < now - QUOTE_MAX_AGE) return "stale";
      const result = await s.subscriptions.update(sub.id, {
        items,
        proration_behavior: "always_invoice",
        proration_date: quotedAt,
        payment_behavior: "pending_if_incomplete", // the plan only changes once the invoice is paid
      });
      if (result.pending_update) return "unpaid";
      // Stripe doesn't accept metadata together with pending_if_incomplete.
      updated = await applySubscription(await s.subscriptions.update(sub.id, { metadata }));
    } else {
      updated = await applySubscription(await s.subscriptions.update(sub.id, { items, proration_behavior: "create_prorations", metadata }));
    }
  }
  if (updated) void alertOwner({ subject: `Manager plan: ${host.name}, ${properties} properties`, host: updated, lines: [`Plan: ${planText(updated)}`] });
  return updated ? "ok" : "unavailable";
}

const isManagerPrice = (p?: Pick<Stripe.Price, "lookup_key"> | null) => !!p?.lookup_key?.startsWith(MANAGER_KEY);

/** Which plan Stripe says this is and how many properties it covers. */
export function coverageOf(sub: Pick<Stripe.Subscription, "items" | "metadata">): Pick<Host["subscription"], "plan" | "propertyLimit"> & { price?: Host["subscription"]["price"] } {
  const item = sub.items?.data?.[0];
  if (item && isManagerPrice(item.price)) {
    const quantity = item.quantity ?? MANAGER_PLAN.min;
    const currency = item.price.currency.toUpperCase();
    return { plan: MANAGER_PLAN.id, propertyLimit: quantity, price: { currency, amount: fromStripeAmount(currency, (item.price.unit_amount ?? 0) * quantity), months: 1 } };
  }
  const limit = Number(sub.metadata?.propertyLimit);
  return { plan: undefined, propertyLimit: limit > 0 ? limit : undefined }; // no limit stored: opened before it existed
}

/** Stripe's billing portal (update card, download invoices). Needs to be switched on once in the Stripe dashboard. */
export async function billingPortalUrl(host: Host): Promise<string | null> {
  if (isDemoMode() || !host.subscription.stripeCustomerId) return null;
  const session = await stripe()!.billingPortal.sessions.create({
    customer: host.subscription.stripeCustomerId,
    return_url: `${site.baseUrl}/host/account`,
  });
  return session.url;
}

/** Store Stripe's view of a subscription on the host (called from the webhook and after changes). */
export async function applySubscription(sub: Stripe.Subscription) {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const host =
    (sub.metadata?.hostId && (await getHostBy((h) => h.id === sub.metadata.hostId))) ||
    (await getHostBy((h) => h.subscription.stripeCustomerId === customerId));
  if (!host) return null;
  // Newer Stripe API versions moved current_period_end onto the subscription item.
  const item = sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined;
  const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end ?? item?.current_period_end;
  return updateHost(host.id, {
    subscription: {
      status: sub.status as SubscriptionStatus,
      stripeCustomerId: customerId,
      stripeSubscriptionId: sub.id,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      currentPeriodEnd: (sub.status === "trialing" && sub.trial_end ? sub.trial_end : periodEnd) ? new Date((sub.status === "trialing" && sub.trial_end ? sub.trial_end : periodEnd)! * 1000).toISOString() : undefined,
      demo: false,
      ...coverageOf(sub),
      ...(sub.trial_start ? { trialUsed: true } : {}),
      cardOnFile: !!sub.default_payment_method,
    },
  });
}

/**
 * Webhook `invoice.paid`: a host's subscription was charged. The first charge counts as an FTD
 * in the FTD Tracker, renewals as deposits.
 */
export async function recordSubscriptionPayment(invoice: Stripe.Invoice) {
  if (!invoice.amount_paid || !invoice.id) return;
  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const host = customerId ? await getHostBy((h) => h.subscription.stripeCustomerId === customerId) : null;
  if (!host) return;
  // The first money from this host: at sign-up, or (after a free trial, whose own invoice is €0) the first renewal.
  const earlier = customerId ? await stripe()?.invoices.list({ customer: customerId, status: "paid", created: { lt: invoice.created }, limit: 100 }) : null;
  const first = !earlier?.data.some((i) => i.amount_paid > 0 && i.id !== invoice.id);
  const upgrade = invoice.billing_reason === "subscription_update";
  const paid = formatAmount(invoice.amount_paid, invoice.currency);
  await alertOwner({
    subject: first ? `New subscriber: ${host.name}, ${planText(host) || paid}` : `${upgrade ? "Added properties, paid" : "Renewal paid"}: ${host.name}, ${paid}`,
    host,
    lines: [`${first ? "First payment" : upgrade ? "Plan change" : "Renewal"}: ${paid}`, planText(host) && `Plan: ${planText(host)}`],
  });
  await trackEvent({
    event: first ? "ftd" : "deposit",
    hostId: host.id,
    ref: invoice.id,
    amountCents: invoice.amount_paid,
    currency: invoice.currency,
    date: new Date((invoice.status_transitions?.paid_at ?? invoice.created) * 1000).toISOString().slice(0, 10),
  });
}

/**
 * The host is back from Stripe Checkout: confirm with Stripe (never trust the redirect alone) and
 * switch the subscription on now, without waiting for the webhook. Safe to repeat.
 */
export async function confirmSubscriptionCheckout(host: Host, sessionId: string): Promise<Host> {
  const s = stripe();
  if (!s || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return host;
  try {
    const session = await s.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
    if (session.mode !== "subscription" || session.client_reference_id !== host.id) return host;
    const sub = session.subscription;
    if (!sub || typeof sub === "string") return host;
    return (await applySubscription(sub)) ?? host;
  } catch (err) {
    console.error("[billing] could not confirm checkout session", err);
    return host;
  }
}

/**
 * A failed charge: Stripe's page for the unpaid invoice, where the host pays with the same or a new card.
 * Paying it switches the subscription back to active (webhook), which unlocks the dashboard.
 */
export async function unpaidInvoiceUrl(host: Host): Promise<string | null> {
  const s = stripe();
  const id = host.subscription.stripeSubscriptionId;
  if (!s || !id) return null;
  try {
    const sub = await s.subscriptions.retrieve(id, { expand: ["latest_invoice"] });
    const inv = sub.latest_invoice;
    return inv && typeof inv !== "string" && inv.status === "open" ? (inv.hosted_invoice_url ?? null) : null;
  } catch (err) {
    console.error("[billing] could not load the unpaid invoice", err);
    return null;
  }
}

/** Re-read the subscription from Stripe (e.g. the host just paid a failed invoice and came back). */
export async function refreshSubscription(host: Host): Promise<Host> {
  const s = stripe();
  const id = host.subscription.stripeSubscriptionId;
  if (!s || !id || host.subscription.demo) return host;
  try {
    return (await applySubscription(await s.subscriptions.retrieve(id))) ?? host;
  } catch {
    return host;
  }
}

/** Back from paying for a plan change that the saved card didn't cover: check Stripe, without waiting for the webhook. */
export const afterPlanPayment = async (host: Host, payNeeded?: string) => (payNeeded ? refreshSubscription(host) : host);

/** In demo mode, a cancelled subscription ends once its month is over. */
export async function settleDemoSubscription(host: Host): Promise<Host> {
  const s = host.subscription;
  // A demo trial without a card ends like a real one: the subscription stops.
  if (s.demo && s.status === "trialing" && !s.cardOnFile && s.currentPeriodEnd && s.currentPeriodEnd < new Date().toISOString())
    return (await updateHost(host.id, { subscription: { status: "canceled" } })) ?? host;
  if (s.demo && s.cancelAtPeriodEnd && s.currentPeriodEnd && s.currentPeriodEnd < new Date().toISOString())
    return (await updateHost(host.id, { subscription: { status: "canceled" } })) ?? host;
  return host;
}
