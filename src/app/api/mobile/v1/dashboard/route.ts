import { rememberStays } from "@/lib/bookings";
import { isSynced, syncedStays } from "@/lib/hostaway";
import { MALTA_REGION_ID, recentPeriods } from "@/lib/maltaExport";
import { paymentView, stayView, withHost } from "@/lib/mobile";
import { groupOf } from "@/lib/paymentFilter";
import { ownProperties, withRooms } from "@/lib/rooms";
import { listPayments, listProperties, type PaymentRecord } from "@/lib/store";

const sums = (rows: PaymentRecord[], pick: (p: PaymentRecord) => number) => {
  const m = new Map<string, number>();
  for (const p of rows) m.set(p.quote.currency, (m.get(p.quote.currency) ?? 0) + pick(p));
  return [...m].map(([currency, cents]) => ({ currency, cents })).sort((a, b) => b.cents - a.cents);
};

// The home screen, for every property or one of them (?property=) with its rooms.
export async function GET(req: Request) {
  return withHost(async ({ host, locale }) => {
    const [everyPayment, everyProperty] = await Promise.all([listPayments(host.id), listProperties(host.id)]);
    const selected = everyProperty.find((p) => p.id === new URL(req.url).searchParams.get("property"));
    const properties = selected ? withRooms(selected.id, everyProperty) : everyProperty;
    const ids = new Set(properties.map((p) => p.id));
    const payments = selected ? everyPayment.filter((p) => p.propertyId && ids.has(p.propertyId)) : everyPayment;
    const by = (g: string) => payments.filter((p) => groupOf(p) === g);
    const paid = by("paid"), waiting = by("waiting"), confirm = by("confirm");

    // Six months of tax collected, by the date each payment was confirmed.
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)).toISOString().slice(0, 7));
    const monthly = months.map((month) => ({ month, totals: sums(paid.filter((p) => p.paidAt?.startsWith(month)), (p) => p.quote.taxCents) }));

    const regions = new Map<string, PaymentRecord[]>();
    for (const p of paid) if (!p.quote.manual) regions.set(p.quote.regionName, [...(regions.get(p.quote.regionName) ?? []), p]);

    const connected = properties.some((p) => isSynced(host, p));
    const live = connected ? await syncedStays(host, everyProperty) : { stays: [], errors: [] };
    const stays = connected ? (await rememberStays(host, everyProperty, live)).filter((s) => ids.has(s.propertyId)) : [];
    const linkFor = (propertyId: string, checkIn: string) => payments.find((p) => p.propertyId === propertyId && p.quote.checkIn === checkIn && p.status !== "refunded");

    const card = host.paymentMethods?.card;
    const usesStripe = !!card && (/stripe/i.test(card.provider ?? "") || /(^|\.)stripe\.com\//i.test(card.url.replace(/^https?:\/\//, "")));
    const malta = properties.filter((p) => p.regionId === MALTA_REGION_ID);
    const recent = [...payments].sort((a, b) => lastEvent(b).localeCompare(lastEvent(a)));
    return {
      locale,
      counts: { paid: paid.length, waiting: waiting.length, confirm: confirm.length },
      tax: sums(paid, (p) => p.quote.taxCents),
      outstanding: sums([...waiting, ...confirm].filter((p) => !p.guestsToConfirm), (p) => p.quote.totalCents),
      monthly,
      byRegion: [...regions].map(([name, rows]) => ({ name, cents: rows.reduce((n, p) => n + p.quote.taxCents, 0), currency: rows[0].quote.currency })),
      confirm: confirm.slice(0, 5).map(paymentView),
      recent: recent.slice(0, 5).map(paymentView),
      connected,
      stays: stays.slice(0, 3).map((s) => stayView(s, host.bookingNames ?? {}, linkFor(s.propertyId, s.checkIn))),
      stayCount: stays.length,
      suggestStripe: usesStripe && !host.stripeHook?.secret && !host.stripeConnect,
      malta: !selected && malta.length ? { periods: recentPeriods(now.toISOString().slice(0, 10)), missing: malta.filter((p) => !p.licenceNumber).map((p) => ({ id: p.id, name: p.name })) } : null,
      managed: ownProperties(everyProperty).length,
    };
  });
}

const lastEvent = (p: PaymentRecord) => p.refundedAt ?? p.paidAt ?? p.reportedPaidAt ?? p.createdAt;
