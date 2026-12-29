import { paymentView, withHost } from "@/lib/mobile";
import { groupOf, matchesSearch, pageOf, PAYMENT_GROUPS } from "@/lib/paymentFilter";
import { ownProperties, withRooms } from "@/lib/rooms";
import { listPayments, listProperties, type PaymentRecord } from "@/lib/store";

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const monthEnd = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);

// Guests & payments: the same search, status, stay range and pages as the website's dashboard.
export async function GET(req: Request) {
  return withHost(async ({ host }) => {
    const sp = new URL(req.url).searchParams;
    const month = (k: string) => (MONTH.test(sp.get(k) ?? "") ? sp.get(k)! : "");
    const from = month("from") && `${month("from")}-01`;
    const to = month("to") && monthEnd(month("to"));
    const [everyPayment, everyProperty] = await Promise.all([listPayments(host.id), listProperties(host.id)]);
    const selected = everyProperty.find((p) => p.id === sp.get("property"));
    const ids = new Set(selected ? withRooms(selected.id, everyProperty).map((p) => p.id) : []);
    const stayDate = (p: PaymentRecord) => p.quote.checkIn || p.createdAt.slice(0, 10); // quick links: date sent
    const shown = everyPayment.filter((p) => (!selected || (!!p.propertyId && ids.has(p.propertyId))) && (!from || stayDate(p) >= from) && (!to || stayDate(p) <= to));
    const status = PAYMENT_GROUPS.find((g) => g === sp.get("status"));
    const q = (sp.get("q") ?? "").trim().slice(0, 80);
    const searched = q ? shown.filter((p) => matchesSearch(p, q)) : shown;
    const found = status ? searched.filter((p) => groupOf(p) === status) : searched;
    const list = pageOf(found, Number(sp.get("page")));

    const totals = (rows: PaymentRecord[]) => {
      const tax = new Map<string, number>();
      for (const p of rows) if (groupOf(p) === "paid") tax.set(p.quote.currency, (tax.get(p.quote.currency) ?? 0) + p.quote.taxCents);
      const n = (g: string) => rows.filter((p) => groupOf(p) === g).length;
      return { paid: n("paid"), waiting: n("waiting"), confirm: n("confirm"), refunded: n("refunded"), tax: [...tax].map(([currency, cents]) => ({ currency, cents })) };
    };
    // Each property with its rooms: what a manager passes on to each owner.
    const own = ownProperties(everyProperty);
    const known = new Set(everyProperty.map((p) => p.id));
    const byProperty = selected || own.length < 2 ? [] : [
      ...own.map((p) => {
        const inside = new Set(withRooms(p.id, everyProperty).map((r) => r.id));
        return { id: p.id, name: p.name, ...totals(shown.filter((x) => x.propertyId && inside.has(x.propertyId))) };
      }),
      ...[shown.filter((x) => !x.propertyId || !known.has(x.propertyId))].filter((rows) => rows.length).map((rows) => ({ id: "", name: "", ...totals(rows) })),
    ];
    return { rows: list.rows.map(paymentView), page: list.page, pages: list.pages, total: found.length, totals: totals(searched), byProperty };
  });
}
