// What a host can do to their own payments, bookings and settings. The website (server actions) and the
// phone app (/api/mobile/v1) both call these, so the rules live in one place. Every function takes the
// logged-in host and only ever touches that host's own records.
import { revalidateTag } from "next/cache";
import { syncNow } from "./bookings";
import { CALENDAR_CACHE_TAG } from "./calendar";
import { sendGuestEmail } from "./email";
import { notifyPaid } from "./notify";
import { roomsIn } from "./rooms";
import { deleteProperty, getPayment, listPayments, listProperties, markPaid, refundPayment, updateHost, updatePayment, type Host, type PaymentRecord } from "./store";

/** This host's payment, or null (also when it belongs to someone else). */
export async function ownPayment(host: Host, id: string): Promise<PaymentRecord | null> {
  const p = await getPayment(id);
  return p && p.hostId === host.id ? p : null;
}

/** The host checked their bank: issue the receipt and send the guest their receipt and arrival guide. */
export async function confirmPayment(host: Host, id: string): Promise<PaymentRecord | null> {
  const p = await ownPayment(host, id);
  if (!p) return null;
  if (p.status === "refunded") return p; // already cancelled with a credit note: never a second receipt
  if (p.status === "pending" && p.guestsToConfirm) return p; // party size (and so the amount) not known yet: no receipt
  const res = await markPaid(id, { status: "paid_offline" });
  if (res?.justPaid && (res.record.guestEmail || res.record.guestPhone)) await notifyPaid(res.record);
  return res?.record ?? null;
}

export type ResendResult = { ok?: string; error?: "email" | "wait" | "limit" | "failed" } | null;
const MAX_RESENDS = 10;

/** Send the receipt and arrival guide again, e.g. after correcting the guest's email address. null = not found. */
export async function resendToGuest(host: Host, id: string, rawEmail: unknown): Promise<ResendResult> {
  const p = await ownPayment(host, id);
  if (!p || (p.status !== "paid" && p.status !== "paid_offline")) return null;
  const email = String(rawEmail ?? "").trim().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "email" };
  if ((p.resends ?? 0) >= MAX_RESENDS) return { error: "limit" };
  // A second tap on the button shouldn't send a second email; a corrected address goes straight away.
  if (p.emailSentAt && p.emailSentTo === email && Date.now() - Date.parse(p.emailSentAt) < 60_000) return { error: "wait" };
  const rec = await updatePayment(id, { guestEmail: email });
  const sent = await sendGuestEmail(rec!);
  if (sent) await updatePayment(id, { resends: (p.resends ?? 0) + 1 });
  return sent ? { ok: email } : { error: "failed" };
}

/** Refund / cancel a paid payment: issues a numbered credit note (the host returns the money themselves). */
export async function refundOwn(host: Host, id: string, reason: unknown): Promise<PaymentRecord | null> {
  if (!(await ownPayment(host, id))) return null;
  return refundPayment(id, String(reason ?? "").trim().slice(0, 200));
}

/** Take a payment off the host's lists (an unpaid link stops working; receipts keep working). */
export async function removeOwn(host: Host, id: string): Promise<boolean> {
  if (!(await ownPayment(host, id))) return false;
  await updatePayment(id, { removedAt: new Date().toISOString() });
  return true;
}

/** The guest's name for a calendar booking (feeds don't share names); also fills in a link sent without one. */
export async function nameBooking(host: Host, key: string, booking: { propertyId: string; checkIn: string }, rawName: unknown) {
  const name = String(rawName ?? "").trim().slice(0, 120);
  const names = { ...(host.bookingNames ?? {}) };
  if (name) names[key] = name;
  else delete names[key];
  await updateHost(host.id, { bookingNames: names });
  if (!name) return;
  const link = (await listPayments(host.id)).find(
    (p) => p.propertyId === booking.propertyId && p.quote.checkIn === booking.checkIn && p.status !== "refunded" && !p.guestName,
  );
  if (link) await updatePayment(link.id, { guestName: name });
}

/** Remove a synced booking from the list. The booking itself is kept, so it can be restored. */
export async function hideBooking(host: Host, key: string) {
  const hidden = new Set(host.hiddenStays ?? []);
  hidden.add(key);
  await updateHost(host.id, { hiddenStays: [...hidden].slice(-2000) });
}

export async function restoreBooking(host: Host, key: string) {
  await updateHost(host.id, { hiddenStays: (host.hiddenStays ?? []).filter((k) => k !== key) });
}

/** "Sync now": read every connected calendar live. */
export async function syncBookings(host: Host) {
  revalidateTag(CALENDAR_CACHE_TAG);
  await syncNow(host);
}

/** Delete one of the host's properties. A property with rooms must have them deleted or moved first. */
export async function deleteOwnProperty(host: Host, id: string): Promise<"ok" | "hasRooms" | "notFound"> {
  if (roomsIn(id, await listProperties(host.id)).length) return "hasRooms";
  return (await deleteProperty(id, host.id)) ? "ok" : "notFound";
}

/** Name, business details and what guests see about the host. */
export async function updateProfile(host: Host, get: (field: string) => unknown) {
  const text = (k: string, max = 120) => String(get(k) ?? "").trim().slice(0, max);
  return updateHost(host.id, {
    name: text("name") || host.name,
    businessName: text("businessName") || undefined,
    taxId: text("taxId", 40) || undefined,
    guestContact: text("guestContact", 120) || undefined,
    guestPolicy: text("guestPolicy", 1500) || undefined,
  });
}
