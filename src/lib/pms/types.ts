import type { Party } from "../store";

export type PmsId = "hostaway" | "guesty" | "beds24";
export type Listing = { id: string; name: string };

/** What the host pastes: Beds24 uses one code, the others an account id and a key. */
export type Credentials = { account: string; key: string };
/** `key` is what gets saved for later renewals (Beds24 swaps its one-time code for another key). */
export type Session = { key: string; token: string; expires: string };

/** One confirmed booking, already reduced to what the list needs: no emails, phones or addresses. */
export type Reservation = { id: string; listings: string[]; checkIn: string; checkOut: string; channel?: string; guestName?: string; party?: Party; /** No guest chat behind it (a calendar copy, or a booking typed in by hand). */ noChat?: boolean };

/** A property management system. Apart from messages the host switched on, an adapter only reads. */
export type Pms = {
  id: PmsId;
  /** Exact shape of the credentials, checked before anything is sent. */
  valid(c: Credentials): boolean;
  signIn(c: Credentials): Promise<Session>;
  renew(c: Credentials): Promise<Session>;
  listings(token: string): Promise<Listing[]>;
  /** Confirmed bookings that end today or later. */
  reservations(token: string, today: string): Promise<Reservation[]>;
  /** Write to the guest in the booking's own chat. The only thing we ever send to the system. */
  send(token: string, booking: { id: string; channel?: string }, message: string): Promise<void>;
};

export class PmsFailure extends Error {
  constructor(public status: number) {
    super(`PMS ${status}`);
  }
}

export const MAX_PAGES = 20;

/** Real address, or a pretend server when testing on a developer's computer. */
export const baseUrl = (id: PmsId, real: string) => (process.env.NODE_ENV !== "production" && process.env.PMS_TEST_BASE ? `${process.env.PMS_TEST_BASE}/${id}` : real);

export async function readJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { ...init, headers: { Accept: "application/json", ...init.headers }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new PmsFailure(res.status);
  const data = await res.json().catch(() => null);
  if (!data) throw new PmsFailure(502);
  return data as T;
}

export const expiresIn = (seconds: unknown) => new Date(Date.now() + (Number(seconds) || 86_400) * 1000).toISOString();
const count = (v: unknown) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Math.min(Number(v), 50) : 0);
export const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : "");
export const clean = (v: unknown, max = 120) => String(v ?? "").trim().slice(0, max);

/** Who is staying. Some channels only send a total: it counts as adults only when no child is listed. */
export function partyOf(adults: unknown, children: unknown, infants: unknown, total?: unknown): Party | undefined {
  const c = count(children), i = count(infants);
  const a = count(adults) || (c || i ? 0 : count(total));
  return a ? { adults: a, children: c, infants: i } : undefined;
}
