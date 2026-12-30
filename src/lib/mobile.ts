// What the phone app receives (/api/mobile/v1). Always built from the logged-in host's own records, and
// only the fields a screen shows: never the password hash, Stripe ids or stored file names.
import { NextResponse } from "next/server";
import { getI18n, loadMessages } from "@/i18n/server";
import { localCountryName } from "@/i18n/places";
import { makeT, type T } from "@/i18n/translate";
import { currentHost, isAdmin, isSubscribed, propertyLimit } from "./auth";
import { settleDemoSubscription } from "./billing";
import type { ListedStay } from "./bookings";
import { formatMoney } from "./calc";
import { capSummary, rateSummary } from "./explain";
import { guideCount } from "./guide";
import type { FileView, HostView, PaymentDetail, PaymentView, PropertyView, StayView } from "./mobileTypes";
import { paymentReference } from "./payMethods";
import { groupOf } from "./paymentFilter";
import { formatPlan } from "./pricing";
import { parentOf } from "./rooms";
import { resolveProperty } from "./resolve";
import type { GuestDocument, Host, PaymentRecord, Property } from "./store";

type Ctx = { host: Host; t: T; locale: string };

/**
 * Every app address starts here: the host behind the session, and (unless `closed` is allowed) an active
 * subscription. 401 = log in again; 402 = the account is closed for now, as on the website.
 */
export async function withHost(run: (ctx: Ctx) => Promise<object | Response>, opts: { closed?: boolean } = {}): Promise<Response> {
  const found = await currentHost();
  if (!found) return NextResponse.json({ error: "Please log in", code: "auth" }, { status: 401 });
  const host = await settleDemoSubscription(found);
  const { t, locale } = await getI18n();
  if (!opts.closed && !isSubscribed(host)) return NextResponse.json({ error: t("banner.notSubscribed"), code: "closed" }, { status: 402 });
  const out = await run({ host, t, locale });
  return out instanceof Response ? out : NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}

export const failed = (error: string, status = 400) => NextResponse.json({ error }, { status });

export const fileView = (d: GuestDocument): FileView => ({ id: d.id, fileName: d.fileName, mimeType: d.mimeType, size: d.size });

export function paymentView(p: PaymentRecord): PaymentView {
  return {
    id: p.id,
    group: groupOf(p),
    status: p.status,
    createdAt: p.createdAt,
    guestName: p.guestName,
    guestEmail: p.guestEmail,
    guestPhone: p.guestPhone,
    bookingRef: p.bookingRef,
    propertyId: p.propertyId,
    propertyName: p.propertyName,
    quote: p.quote,
    guestsToConfirm: p.guestsToConfirm,
    nightlyPriceCents: p.nightlyPriceCents,
    reference: paymentReference(p),
    paidVia: p.paidVia,
    paidTo: p.paidTo,
    reportedPaidAt: p.reportedPaidAt,
    paidAt: p.paidAt,
    receiptNumber: p.receiptNumber,
    refundedAt: p.refundedAt,
    refundReason: p.refundReason,
    creditNoteNumber: p.creditNoteNumber,
    emailSentAt: p.emailSentAt,
    emailSentTo: p.emailSentTo,
    emailFailedAt: p.emailFailedAt,
    amountMismatch: p.amountMismatch,
    proofs: (p.proofs ?? []).map(fileView),
    documents: (p.documents ?? []).map(fileView),
  };
}

/** One payment with the messages the host can send, written in the guest's own language. */
export async function paymentDetail(p: PaymentRecord, property: Property | null, fallbackLocale: string): Promise<PaymentDetail> {
  const m = await loadMessages(p.locale ?? fallbackLocale);
  const tg = makeT(m.locale, m.messages);
  const guide = !!property && guideCount(property.guide) > 0;
  const name = p.guestName ? ` ${p.guestName}` : "";
  return {
    ...paymentView(p),
    hasGuide: guide,
    remindText: tg("remind.text", { name, amount: formatMoney(p.quote.totalCents, p.quote.currency, m.locale) }),
    remindSubject: tg("remind.subject"),
    resendText: tg(guide ? "resend.text" : "resend.textReceipt", { name }),
  };
}

export function propertyView(p: Property, all: Property[], t: T): PropertyView {
  const r = resolveProperty(p);
  const today = new Date().toISOString().slice(0, 10);
  const from = r?.acc.seasons?.map((x) => x.validFrom).filter((d): d is string => !!d && d > today).sort()[0];
  const { id, name, regionId, accommodationTypeId, customTax, documents, documentsRequest, guide, licenceNumber, extraLicences } = p;
  return {
    id, name, regionId, accommodationTypeId, customTax, documents, documentsRequest, guide, licenceNumber, extraLicences,
    roomOf: parentOf(p, all)?.id,
    calendars: Object.fromEntries(Object.entries(p.calendars ?? {}).filter(([, v]) => v)) as Record<string, string>,
    guideCount: guideCount(p.guide),
    info: r && {
      flag: r.country.flag,
      place: r.region.name.split(" (")[0],
      country: r.country.name,
      own: r.region.id.startsWith("custom:"),
      accLabel: t.raw(`a:${r.acc.label}`),
      taxName: r.region.taxName,
      basis: r.acc.basis,
      currency: r.region.currency,
      minTaxableAge: r.region.minTaxableAge,
      rate: rateSummary(r.region, r.acc, today, t),
      cap: capSummary(r.region, r.acc, today, t),
      next: from ? { from, rate: rateSummary(r.region, r.acc, from, t), cap: capSummary(r.region, r.acc, from, t) } : undefined,
    },
  };
}

export function stayView(s: ListedStay, names: Record<string, string>, link?: PaymentRecord): StayView {
  const bookingKey = `${s.source}:${s.uid}`;
  return {
    key: s.key, bookingKey, name: names[bookingKey] ?? s.guestName, propertyId: s.propertyId, propertyName: s.propertyName, source: s.source,
    checkIn: s.checkIn, checkOut: s.checkOut, nights: s.nights, reservationCode: s.reservationCode, phoneLast4: s.phoneLast4, missing: s.missing,
    link: link && paymentView(link),
  };
}

export function hostView(host: Host, locale: string): HostView {
  const sub = host.subscription;
  const active = isSubscribed(host);
  return {
    id: host.id,
    email: host.email,
    name: host.name,
    businessName: host.businessName,
    taxId: host.taxId,
    guestContact: host.guestContact,
    guestPolicy: host.guestPolicy,
    pushOff: host.pushOff ?? [],
    plan: {
      active,
      admin: isAdmin(host),
      status: sub.status,
      manager: sub.plan === "manager",
      price: sub.price && active ? formatPlan(sub.price.currency, sub.price.amount, locale) : undefined,
      months: sub.price?.months ?? 1,
      periodEnd: sub.currentPeriodEnd,
      cancelling: !!sub.cancelAtPeriodEnd,
      cardOnFile: !!sub.cardOnFile,
      limit: propertyLimit(host),
    },
  };
}

export const countryLabel = (code: string, name: string, locale: string) => localCountryName(code, name, locale);
