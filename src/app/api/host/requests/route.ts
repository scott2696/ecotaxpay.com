import { NextResponse } from "next/server";
import { calculate, QuoteError } from "@/lib/calc";
import { parseStay } from "@/lib/parseStay";
import { resolveProperty } from "@/lib/resolve";
import type { MessageKey } from "@/i18n/messages/en";
import { getI18n } from "@/i18n/server";
import { subscribedHost, isSubscribed } from "@/lib/auth";
import { hasPaymentMethods } from "@/lib/payMethods";
import { createPayment, getPayment, getProperty, updatePayment, type PaymentRecord } from "@/lib/store";
import { normalizePhone } from "@/lib/whatsapp";
import { manualQuote, QUICK_CURRENCIES, QUICK_MAX_CENTS, QUICK_MIN_CENTS } from "@/lib/quick";
import { money } from "@/i18n/translate";

const clean = (v: unknown, max = 120) => String(v ?? "").trim().slice(0, max);

type Fields = Omit<PaymentRecord, "id" | "createdAt" | "status">;
type Built = { fields: Fields } | { error: string; status: number };

// Host creates a payment request; the stay details are frozen server-side.
export async function POST(req: Request) {
  const built = await build(await req.json());
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: built.status });
  const rec = await createPayment(built.fields);
  return NextResponse.json({ id: rec.id, path: `/p/${rec.id}` });
}

// Host corrects a link that hasn't been paid yet (wrong amount, dates or guests). The link itself stays the same.
export async function PATCH(req: Request) {
  const body = await req.json();
  const { t } = await getI18n();
  const host = await subscribedHost();
  const existing = await getPayment(String(body.id ?? ""));
  if (!host || !existing || existing.hostId !== host.id || existing.removedAt) return NextResponse.json({ error: t("q.invalid") }, { status: 404 });
  if (existing.status !== "pending" || existing.reportedPaidAt) return NextResponse.json({ error: t("edit.locked") }, { status: 409 });
  const built = await build(body);
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: built.status });
  await updatePayment(existing.id, {
    ...built.fields,
    guestsConfirmedAt: undefined,
    amountMismatch: undefined,
    stripeSessionId: undefined,
    editedAt: new Date().toISOString(),
  });
  return NextResponse.json({ id: existing.id, path: `/p/${existing.id}` });
}

async function build(body: Record<string, unknown>): Promise<Built> {
  const host = await subscribedHost();
  const { t } = await getI18n();
  const fail = (error: string, status = 400): Built => ({ error, status });
  if (!host) return fail("Please log in", 401);
  if (!isSubscribed(host)) return fail(t("err.notSubscribed"), 402);
  if (!hasPaymentMethods(host)) return fail(t("err.methodsFirst"), 409);
  const guestName = clean(body.guestName);
  const guestEmail = clean(body.guestEmail, 200);
  if (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail))
    return fail(t("err.guestEmail"));
  const rawPhone = clean(body.guestPhone, 30);
  const guestPhone = normalizePhone(rawPhone) ?? undefined;
  if (rawPhone && !guestPhone)
    return fail(t("err.guestMobile"));

  // Quick link: just an amount. No apartment, stay or guest details are needed.
  if (body.quick) {
    const currency = String(body.currency ?? "");
    if (!(QUICK_CURRENCIES as readonly string[]).includes(currency)) return fail(t("q.invalid"));
    const amountCents = Math.round(Number(String(body.amount ?? "").replace(",", ".")) * 100);
    if (!Number.isFinite(amountCents) || amountCents < QUICK_MIN_CENTS || amountCents > QUICK_MAX_CENTS)
      return fail(t("quick.min", { amount: money(QUICK_MIN_CENTS, currency, t.locale) }));
    return { fields: { hostId: host.id, guestName, guestEmail, guestPhone, quote: manualQuote(amountCents, currency, clean(body.description, 80)) } };
  }

  const found = await getProperty(String(body.propertyId ?? ""));
  const property = found?.hostId === host.id ? found : null;
  if (!property) return fail(t("err.chooseApartment"));
  // Guest name is optional (calendar bookings don't include it; the guest can add it when paying).
  // Party size unknown: the guest enters it on the payment page and the tax is recalculated then.
  // Airbnb guests never get a link, so the host has to say who is staying.
  const airbnb = body.platform === "airbnb";
  const guestsByGuest = body.guestsByGuest === true && !airbnb;
  const stay = parseStay({ ...body, ...(guestsByGuest ? { adults: 1, childAges: [] } : {}) });

  let quote;
  try {
    // Destination + accommodation type always come from the saved property.
    const rules = resolveProperty(property);
    if (!rules) return fail(t("err.destinationGone"));
    quote = calculate({ ...stay, regionId: rules.region.id, accommodationTypeId: rules.acc.id }, undefined, rules);
  } catch (e) {
    return fail(e instanceof QuoteError ? t(e.key as MessageKey) : t("q.invalid"));
  }
  if (!guestsByGuest && quote.totalCents < 50) return fail(t("form.noTax"));

  return { fields: {
    hostId: host.id,
    guestName,
    guestEmail,
    guestPhone,
    bookingRef: clean(body.bookingRef, 60) || undefined,
    propertyId: property.id,
    propertyName: property.name,
    quote,
    guestsToConfirm: guestsByGuest || undefined,
    nightlyPriceCents: stay.nightlyPriceCents,
    platform: airbnb ? "airbnb" : undefined,
  } };
}
