"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActiveHost as requireHost } from "@/lib/auth";
import * as ops from "@/lib/hostOps";
import type { ResendResult } from "@/lib/hostOps";

// The rules themselves are in lib/hostOps.ts, shared with the phone app.

/** Host confirms the guest's direct payment arrived (or cash was handed over): issue the receipt. */
export async function markPaidOffline(id: string) {
  const host = await requireHost();
  if (!(await ops.confirmPayment(host, id))) throw new Error("Not found");
  revalidatePath("/host");
}

/** Send the receipt and arrival guide to the guest again, e.g. after correcting their email address. */
export async function resendGuide(id: string, _prev: ResendResult, form: FormData): Promise<ResendResult> {
  const host = await requireHost();
  const result = await ops.resendToGuest(host, id, form.get("email"));
  if (!result) throw new Error("Not found");
  if (result.ok || result.error === "failed") revalidatePath("/host");
  return result;
}

/** Save the guest's name for an Airbnb / Booking.com booking (calendar feeds don't share names). */
export async function saveBookingName(key: string, booking: { propertyId: string; checkIn: string }, form: FormData) {
  const host = await requireHost();
  await ops.nameBooking(host, key, booking, form.get("name"));
  revalidatePath("/host");
}

/** Delete one of this host's apartments (after a confirmation step on the Apartments page). */
export async function removeProperty(id: string) {
  const host = await requireHost();
  if ((await ops.deleteOwnProperty(host, id)) === "hasRooms") redirect("/host/properties?hasRooms=1");
  revalidatePath("/host/properties");
  revalidatePath("/host");
  redirect("/host/properties?deleted=1");
}

/** Refund / cancel a paid payment: issues a numbered credit note (the money is refunded by the host directly). */
export async function refundPaid(id: string, form: FormData) {
  const host = await requireHost();
  await ops.refundOwn(host, id, form.get("reason"));
  revalidatePath("/host");
}

/** Remove a payment link / transaction from the dashboard (an unpaid link stops working; receipts keep working). */
export async function removePayment(id: string) {
  const host = await requireHost();
  await ops.removeOwn(host, id);
  revalidatePath("/host");
}

/** Remove a synced booking from the dashboard list (restorable from "Removed bookings"). */
export async function hideStay(key: string) {
  const host = await requireHost();
  await ops.hideBooking(host, key);
  revalidatePath("/host");
}

/** Put a removed booking back in the list. */
export async function restoreStay(key: string) {
  const host = await requireHost();
  await ops.restoreBooking(host, key);
  revalidatePath("/host");
}

/** "Sync now": drop cached Airbnb / Booking.com calendars and reload the dashboard. */
export async function syncCalendars() {
  const host = await requireHost();
  await ops.syncBookings(host);
  revalidatePath("/host");
}
