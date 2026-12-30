// Hostaway connection: unlike calendar links, Hostaway's API shares how many adults, children and
// infants are in each booking. The host creates an API key in their Hostaway dashboard and pastes it
// here; we only ever read (listings and upcoming reservations), never change anything in Hostaway.
// API reference: https://api.hostaway.com/documentation
import { upcomingStays, type CalendarError, type CalendarResult, type Stay } from "./calendar";
import { openSecret, sealSecret } from "./stripeHook";
import { updateHost, type Host, type Property } from "./store";

const base = () => (process.env.NODE_ENV !== "production" && process.env.HOSTAWAY_API_BASE) || "https://api.hostaway.com/v1";
const PAGE = 500;
const MAX_PAGES = 10;
const CACHE_MS = 10 * 60_000;

export type HostawayListing = { id: string; name: string };
export type HostawayError = "key" | "failed";

class HostawayFailure extends Error {
  constructor(public status: number) {
    super(`Hostaway ${status}`);
  }
}

/** Hostaway's channel ids → our platform ids. Channels fed by an iCal link carry no real guest count. */
const CHANNELS: Record<number, string> = { 2018: "airbnb", 2005: "booking", 2002: "vrbo", 2009: "vrbo", 2010: "vrbo", 2007: "expedia", 2016: "tripadvisor" };
const ICAL_CHANNELS = new Set([2009, 2010, 2015, 2016]);
/** Confirmed bookings only: not enquiries, requests, cancellations or the owner's own stays (no tourist tax link needed). */
const BOOKED = new Set(["new", "modified"]);

export type HostawayReservation = {
  id: number; listingMapId: number; channelId?: number | null; status?: string | null; guestName?: string | null;
  arrivalDate?: string | null; departureDate?: string | null; isDatesUnspecified?: number | null;
  numberOfGuests?: number | null; adults?: number | null; children?: number | null; infants?: number | null;
};

const count = (v: unknown) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Math.min(Number(v), 50) : 0);
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);

/** Hostaway reservations → stays for the matching properties. Several rooms can share one listing only if the host maps them so. */
export function reservationsToStays(rows: HostawayReservation[], properties: Pick<Property, "id" | "name" | "hostawayListingId">[], today: string): Stay[] {
  return rows.flatMap((r) => {
    if (!BOOKED.has(String(r.status)) || r.isDatesUnspecified || !isDay(r.arrivalDate) || !isDay(r.departureDate)) return [];
    const checkIn = r.arrivalDate.slice(0, 10), checkOut = r.departureDate.slice(0, 10);
    const nights = Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000);
    if (!(nights > 0) || checkOut < today) return [];
    const children = count(r.children), infants = count(r.infants);
    // Some channels only send a total: use it only when nobody is listed as a child.
    const adults = count(r.adults) || (children || infants ? 0 : count(r.numberOfGuests));
    const known = adults > 0 && !ICAL_CHANNELS.has(Number(r.channelId));
    return properties
      .filter((p) => p.hostawayListingId === String(r.listingMapId))
      .map((p) => ({
        propertyId: p.id, propertyName: p.name, source: "hostaway", uid: `api-${r.id}`, checkIn, checkOut, nights,
        channel: CHANNELS[Number(r.channelId)] ?? "hostaway",
        guestName: String(r.guestName ?? "").trim().slice(0, 120) || undefined,
        ...(known ? { party: { adults, children, infants } } : {}),
      }));
  });
}

async function call<T>(path: string, token: string): Promise<{ result: T; count?: number }> {
  const res = await fetch(`${base()}${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  const data = res.ok ? await res.json().catch(() => null) : null;
  if (!res.ok || data?.status !== "success") throw new HostawayFailure(res.ok ? 502 : res.status);
  return data;
}

async function newToken(accountId: string, secret: string): Promise<{ token: string; expires: string }> {
  const res = await fetch(`${base()}/accessTokens`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: accountId, client_secret: secret, scope: "general" }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const data = res.ok ? await res.json().catch(() => null) : null;
  if (!data?.access_token) throw new HostawayFailure(res.ok ? 502 : res.status);
  return { token: String(data.access_token), expires: new Date(Date.now() + (Number(data.expires_in) || 86_400) * 1000).toISOString() };
}

/** Run a read with the saved token, renewing it once if Hostaway no longer accepts it. */
async function withToken<T>(host: Host, run: (token: string) => Promise<T>): Promise<T> {
  const h = host.hostaway;
  const secret = h && openSecret(h.secret);
  if (!h || !secret) throw new HostawayFailure(401);
  const saved = h.tokenExpires > new Date(Date.now() + 86_400_000).toISOString() ? openSecret(h.token) : null;
  if (saved)
    try {
      return await run(saved);
    } catch (e) {
      if (!(e instanceof HostawayFailure) || (e.status !== 401 && e.status !== 403)) throw e;
    }
  const fresh = await newToken(h.accountId, secret);
  await updateHost(host.id, { hostaway: { ...h, token: sealSecret(fresh.token), tokenExpires: fresh.expires } });
  return run(fresh.token);
}

async function readListings(token: string): Promise<HostawayListing[]> {
  const out: HostawayListing[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { result } = await call<{ id: number; name?: string; internalListingName?: string }[]>(`/listings?limit=${PAGE}&offset=${page * PAGE}`, token);
    out.push(...result.map((l) => ({ id: String(l.id), name: String(l.internalListingName || l.name || l.id).slice(0, 160) })));
    if (result.length < PAGE) break;
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** Check the account id and API key with Hostaway, then save them (encrypted) on the host. */
export async function connectHostaway(host: Host, accountId: string, secret: string): Promise<{ ok: true; listings: HostawayListing[] } | { ok: false; error: HostawayError }> {
  try {
    const { token, expires } = await newToken(accountId, secret);
    const listings = await readListings(token);
    await updateHost(host.id, { hostaway: { accountId, secret: sealSecret(secret), token: sealSecret(token), tokenExpires: expires, connectedAt: new Date().toISOString() } });
    cache.delete(host.id);
    return { ok: true, listings };
  } catch (e) {
    return { ok: false, error: e instanceof HostawayFailure && [400, 401, 403].includes(e.status) ? "key" : "failed" };
  }
}

export async function hostawayListings(host: Host): Promise<HostawayListing[] | null> {
  try {
    return await withToken(host, readListings);
  } catch {
    return null;
  }
}

/** The listing whose name matches a property's, to save the host picking each one. */
export function suggestListing(name: string, listings: HostawayListing[]): string {
  const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const n = norm(name);
  const same = n ? listings.filter((l) => norm(l.name) === n) : [];
  return same.length === 1 ? same[0].id : "";
}

const cache = new Map<string, { until: number; rows?: HostawayReservation[]; error?: CalendarError }>();
export const forgetHostaway = (hostId: string) => cache.delete(hostId);

async function reservations(host: Host, today: string, fresh: boolean): Promise<{ rows?: HostawayReservation[]; error?: CalendarError }> {
  const hit = cache.get(host.id);
  if (!fresh && hit && hit.until > Date.now()) return hit;
  let value: { rows?: HostawayReservation[]; error?: CalendarError };
  let keep = CACHE_MS;
  try {
    value = {
      rows: await withToken(host, async (token) => {
        const rows: HostawayReservation[] = [];
        for (let page = 0; page < MAX_PAGES; page++) {
          const { result } = await call<HostawayReservation[]>(`/reservations?limit=${PAGE}&offset=${page * PAGE}&departureStartDate=${today}`, token);
          // Keep only what the list needs: no emails, phone numbers or addresses stay in memory.
          rows.push(...result.map(({ id, listingMapId, channelId, status, guestName, arrivalDate, departureDate, isDatesUnspecified, numberOfGuests, adults, children, infants }) =>
            ({ id, listingMapId, channelId, status, guestName, arrivalDate, departureDate, isDatesUnspecified, numberOfGuests, adults, children, infants })));
          if (result.length < PAGE) break;
        }
        return rows;
      }),
    };
  } catch (e) {
    value = { error: e instanceof HostawayFailure ? { code: "status", status: e.status } : { code: "failed" } };
    keep = CACHE_MS / 2;
  }
  if (cache.size > 2000) cache.clear();
  cache.set(host.id, { ...value, until: Date.now() + keep });
  return value;
}

/** This property gets bookings from a calendar link or from Hostaway. */
export const isSynced = (host: Pick<Host, "hostaway">, p: Pick<Property, "calendars" | "hostawayListingId">) =>
  Object.values(p.calendars ?? {}).some(Boolean) || !!(host.hostaway && p.hostawayListingId);

/** Every upcoming stay for a host: calendar links and Hostaway together. */
export async function syncedStays(host: Host, properties: Property[], today = new Date().toISOString().slice(0, 10), fresh = false): Promise<CalendarResult> {
  const mapped = host.hostaway ? properties.filter((p) => p.hostawayListingId) : [];
  const [calendars, api] = await Promise.all([upcomingStays(properties, today, fresh), mapped.length ? reservations(host, today, fresh) : null]);
  if (!api) return calendars;
  return {
    stays: [...calendars.stays, ...reservationsToStays(api.rows ?? [], mapped, today)],
    errors: [...calendars.errors, ...(api.error ? mapped.map((p) => ({ propertyName: p.name, source: "hostaway", error: api.error! })) : [])],
  };
}
