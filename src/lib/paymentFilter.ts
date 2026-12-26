// The dashboard's payments list: status groups, search and pages.
import { paymentReference } from "./payMethods";
import type { PaymentRecord } from "./store";

export const PAGE_SIZE = 25;
export const PAYMENT_GROUPS = ["confirm", "waiting", "paid", "refunded"] as const;
export type PaymentGroup = (typeof PAYMENT_GROUPS)[number];

/** Each payment is in exactly one group: "confirm" = the guest says they paid, "waiting" = not paid yet. */
export function groupOf(p: Pick<PaymentRecord, "status" | "reportedPaidAt">): PaymentGroup {
  if (p.status === "refunded") return "refunded";
  if (p.status === "pending") return p.reportedPaidAt ? "confirm" : "waiting";
  return "paid";
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Every word must appear in the guest's name, contact details, booking or payment reference, receipt number or property. */
export function matchesSearch(p: PaymentRecord, q: string): boolean {
  const text = plain([p.guestName, p.guestEmail, p.guestPhone, p.bookingRef, p.propertyName, p.receiptNumber, p.creditNoteNumber, paymentReference(p)].filter(Boolean).join(" "));
  return plain(q).split(/\s+/).every((w) => text.includes(w));
}

export function pageOf<T>(rows: T[], wanted: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(1, Math.floor(wanted) || 1), pages);
  const start = (page - 1) * size;
  return { rows: rows.slice(start, start + size), page, pages, from: rows.length ? start + 1 : 0, to: Math.min(start + size, rows.length) };
}
