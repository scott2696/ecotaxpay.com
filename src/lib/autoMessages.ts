// Automatic payment links: a chosen number of days before arrival, make the link for a booking and send it to
// the guest in the booking's own chat, through the host's property management system. Only for hosts who
// connected one and switched this on. Runs hourly (see api/health), from 10:00 to 20:00 in Malta.
import { loadMessages } from "@/i18n/server";
import { makeT, money } from "@/i18n/translate";
import { linksActive } from "./auth";
import { rememberStays, type ListedStay } from "./bookings";
import { calculate, QuoteError } from "./calc";
import { site } from "./config";
import { hasPaymentMethods } from "./payMethods";
import { isApiStay, sendToGuest, syncedStays } from "./pms";
import { PmsFailure } from "./pms/types";
import { resolveProperty } from "./resolve";
import { guestMessage, withOwnText, type MessageData, type MessageTemplate } from "./sendMessage";
import { createPayment, getHost, getPayment, listHosts, listPayments, listProperties, updateHost, type AutoSent, type Host, type PaymentRecord, type Property } from "./store";

export const AUTO_DAYS = [1, 2, 3, 4, 5, 7, 10, 14, 21, 30];
const MAX_TRIES = 3;
/** Per host and hour: Hostaway accepts 30 messages a minute. The rest go out in the next round. */
const MAX_PER_RUN = 25;
const DAY = 86_400_000;

/** Bookings whose guest should hear from us now. */
export function dueStays(host: Pick<Host, "autoMessages" | "autoSent" | "pms">, stays: ListedStay[], payments: Pick<PaymentRecord, "id" | "propertyId" | "quote" | "status">[], today: string): ListedStay[] {
  const auto = host.autoMessages;
  if (!auto || !host.pms) return [];
  const until = new Date(Date.parse(`${today}T00:00:00Z`) + auto.days * DAY).toISOString().slice(0, 10);
  return stays.filter((s) => {
    if (!isApiStay(s) || s.source !== host.pms!.id || s.missing || s.noChat || s.checkIn < today || s.checkIn > until) return false;
    if (s.channel === "airbnb" && !auto.airbnb) return false;
    const before = host.autoSent?.[s.key];
    if (before && (before.state !== "failed" || (before.tries ?? 1) >= MAX_TRIES)) return false;
    // The host already made a link for this stay (and may have sent it): never write a second time.
    return !payments.some((p) => p.propertyId === s.propertyId && p.quote.checkIn === s.checkIn && p.status !== "refunded" && p.id !== before?.paymentId);
  });
}

export async function messageTemplate(lang: string, host: Pick<Host, "name" | "businessName">): Promise<MessageTemplate> {
  const { locale, messages } = await loadMessages(lang);
  const t = makeT(locale, messages);
  return { message: t("send.message"), messageNoAmount: t("send.messageNoAmount"), subject: t("send.subject"), quickMessage: t("send.messageQuick"), quickMessageAnon: t("send.messageQuickAnon"), defaultTax: t("quick.defaultTax"), host: host.businessName || host.name };
}

/** The payment link for a booking. "price": the tax depends on the room price, which only the host knows. null: no tax to pay. */
async function linkFor(host: Host, stay: ListedStay, property: Property): Promise<PaymentRecord | "price" | null> {
  const rules = resolveProperty(property);
  if (!rules) return null;
  const party = stay.party;
  // Airbnb counts 13-year-olds as adults and nobody shares children's ages: then the guest confirms who is staying.
  const certain = !!party && !party.children && !party.infants && stay.channel !== "airbnb";
  let quote;
  try {
    quote = calculate({ regionId: rules.region.id, accommodationTypeId: rules.acc.id, checkIn: stay.checkIn, nights: stay.nights, adults: certain ? Math.min(party.adults, 20) : 1, childAges: [] }, undefined, rules);
  } catch (e) {
    if (e instanceof QuoteError) return "price";
    throw e;
  }
  if (quote.totalCents < 50) return null;
  return createPayment({
    hostId: host.id, guestName: host.bookingNames?.[`${stay.source}:${stay.uid}`] ?? stay.guestName ?? "", guestEmail: "", bookingRef: stay.reservationCode,
    propertyId: property.id, propertyName: property.name, quote, guestsToConfirm: certain ? undefined : true, bookedParty: certain ? undefined : party,
  });
}

async function runHost(id: string, today: string): Promise<number> {
  const host = await getHost(id);
  if (!host?.autoMessages || !host.pms || !linksActive(host) || !hasPaymentMethods(host)) return 0;
  const properties = await listProperties(host.id);
  const live = await syncedStays(host, properties, today, true);
  // Couldn't read the bookings: a cancelled one might still look fine, so write to nobody this hour.
  if (live.errors.some((e) => e.source === host.pms!.id)) return 0;
  const stays = await rememberStays((await getHost(id))!, properties, live, today, true);
  const due = dueStays(host, stays, await listPayments(host.id), today).slice(0, MAX_PER_RUN);
  const save = async (key: string, entry: AutoSent) => {
    const latest = await getHost(id);
    const kept = Object.entries(latest?.autoSent ?? {}).filter(([k]) => latest?.savedStays?.[k]);
    await updateHost(id, { autoSent: { ...Object.fromEntries(kept), [key]: entry } });
  };
  let sent = 0;
  for (const stay of due) {
    const now = await getHost(id);
    if (!now?.autoMessages || !now.pms) break; // switched off meanwhile
    const before = now.autoSent?.[stay.key];
    const tries = (before?.tries ?? 0) + 1;
    const at = new Date().toISOString();
    const property = properties.find((p) => p.id === stay.propertyId)!;
    const earlier = before?.paymentId ? await getPayment(before.paymentId) : null;
    if (earlier && (earlier.removedAt || earlier.status !== "pending" || earlier.reportedPaidAt)) continue;
    const link = earlier ?? (await linkFor(now, stay, property));
    if (!link) continue;
    if (link === "price") {
      await save(stay.key, { state: "price", at });
      continue;
    }
    await save(stay.key, { state: "sending", at, paymentId: link.id, tries });
    const lang = now.autoMessages.lang;
    const data: MessageData = {
      url: `${site.baseUrl}/p/${link.id}`,
      guestName: link.guestName, amount: link.guestsToConfirm ? "" : money(link.quote.totalCents, link.quote.currency, lang),
      taxName: link.quote.taxName ?? "", checkIn: stay.checkIn, checkOut: stay.checkOut, propertyName: property.name,
    };
    try {
      const ours = await messageTemplate(lang, now);
      const tpl = now.autoMessages.own && now.autoText ? withOwnText(ours, now.autoText) : ours;
      await sendToGuest(now, stay, guestMessage(tpl, lang, data).message);
      await save(stay.key, { state: "sent", at, paymentId: link.id, tries });
      sent++;
    } catch (e) {
      // A clear "no" can be tried again next hour. No answer at all: it may have arrived, so don't risk a second one.
      const refused = e instanceof PmsFailure && e.status >= 400 && e.status < 500;
      await save(stay.key, { state: "failed", at, paymentId: link.id, tries: refused ? tries : MAX_TRIES });
      console.error(`[auto] host ${id}: message not sent (${e instanceof PmsFailure ? e.status : "no answer"})`);
    }
  }
  return sent;
}

let running = false;
export async function runAutoMessages(now = new Date()): Promise<number> {
  if (running) return 0;
  const malta = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Malta", dateStyle: "short", timeStyle: "short" }).format(now);
  const hour = Number(malta.slice(11, 13));
  if (process.env.NODE_ENV === "production" && (hour < 10 || hour >= 20)) return 0;
  running = true;
  let sent = 0;
  try {
    for (const h of await listHosts()) {
      if (!h.autoMessages || !h.pms) continue;
      // One host's trouble never holds up the others.
      sent += await runHost(h.id, malta.slice(0, 10)).catch((e) => (console.error(`[auto] host ${h.id} failed`, (e as Error).message), 0));
    }
  } finally {
    running = false;
  }
  if (sent) console.log(`[auto] ${sent} message(s) sent`);
  return sent;
}
