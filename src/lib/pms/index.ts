// Property management systems (Hostaway, Guesty, Beds24). Calendar links only share dates; these share how
// many adults and children are in each booking. The host makes a key in their own account and pastes it here;
// we only read listings and upcoming bookings, and send the messages the host switched on (autoMessages.ts). To add a system: write an adapter and list it below, but
// only if that company lets hosts give their key to an outside service.
import { upcomingStays, type CalendarError, type CalendarResult, type Stay } from "../calendar";
import { openSecret, sealSecret } from "../stripeHook";
import { updateHost, type Host, type Property } from "../store";
import { beds24 } from "./beds24";
import { guesty } from "./guesty";
import { hostaway } from "./hostaway";
import { PmsFailure, type Credentials, type Listing, type Pms, type PmsId, type Reservation, type Session } from "./types";

const SYSTEMS: Record<PmsId, Pms> = { hostaway, guesty, beds24 };
export const systemById = (id: unknown): Pms | undefined => (typeof id === "string" && Object.hasOwn(SYSTEMS, id) ? SYSTEMS[id as PmsId] : undefined);

const CACHE_MS = 10 * 60_000;
const REFUSED = [400, 401, 403];

export const isApiStay = (s: Pick<Stay, "source" | "uid">) => !!systemById(s.source) && s.uid.startsWith("api-");

export function toStays(system: PmsId, rows: Reservation[], properties: Pick<Property, "id" | "name" | "pmsListingId">[], today: string): Stay[] {
  return rows.flatMap((r) => {
    const nights = Math.round((Date.parse(`${r.checkOut}T00:00:00Z`) - Date.parse(`${r.checkIn}T00:00:00Z`)) / 86_400_000);
    if (!(nights > 0) || r.checkOut < today) return [];
    return properties
      .filter((p) => p.pmsListingId && r.listings.includes(p.pmsListingId))
      .map((p) => ({
        propertyId: p.id, propertyName: p.name, source: system, uid: `api-${r.id}`, checkIn: r.checkIn, checkOut: r.checkOut, nights,
        channel: r.channel ?? system, guestName: r.guestName || undefined, ...(r.noChat ? { noChat: true } : {}), ...(r.party ? { party: r.party } : {}),
      }));
  });
}

const sealed = (s: Session) => ({ secret: sealSecret(s.key), token: sealSecret(s.token), tokenExpires: s.expires });

/** Run a read with the saved token, renewing it once if it ran out or is no longer accepted. */
async function withToken<T>(host: Host, run: (system: Pms, token: string) => Promise<T>): Promise<T> {
  const saved = host.pms;
  const system = systemById(saved?.id);
  const key = saved && openSecret(saved.secret);
  if (!saved || !system || !key) throw new PmsFailure(401);
  const token = saved.tokenExpires > new Date(Date.now() + 5 * 60_000).toISOString() ? openSecret(saved.token) : null;
  if (token)
    try {
      return await run(system, token);
    } catch (e) {
      if (!(e instanceof PmsFailure) || (e.status !== 401 && e.status !== 403)) throw e;
    }
  const fresh = await system.renew({ account: saved.account, key });
  await updateHost(host.id, { pms: { ...saved, ...sealed(fresh) } });
  return run(system, fresh.token);
}

const byName = (a: Listing, b: Listing) => a.name.localeCompare(b.name);

/** Check the host's credentials with their system, then save them (encrypted). */
export async function connectPms(host: Host, system: Pms, credentials: Credentials): Promise<{ ok: true; listings: Listing[] } | { ok: false; error: "key" | "failed" }> {
  try {
    const session = await system.signIn(credentials);
    const listings = (await system.listings(session.token)).sort(byName);
    await updateHost(host.id, { pms: { id: system.id, account: credentials.account, ...sealed(session), connectedAt: new Date().toISOString() } });
    cache.delete(host.id);
    return { ok: true, listings };
  } catch (e) {
    return { ok: false, error: e instanceof PmsFailure && REFUSED.includes(e.status) ? "key" : "failed" };
  }
}

/** Write to the guest in this booking's chat. Throws PmsFailure when the system refuses. */
export const sendToGuest = (host: Host, stay: Pick<Stay, "uid" | "channel">, message: string) =>
  withToken(host, (system, token) => system.send(token, { id: stay.uid.replace(/^api-/, ""), channel: stay.channel }, message));

export async function pmsListings(host: Host): Promise<Listing[] | null> {
  try {
    return (await withToken(host, (system, token) => system.listings(token))).sort(byName);
  } catch {
    return null;
  }
}

/** The listing whose name matches a property's, to save the host picking each one. */
export function suggestListing(name: string, listings: Listing[]): string {
  const norm = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const n = norm(name);
  const same = n ? listings.filter((l) => norm(l.name) === n) : [];
  return same.length === 1 ? same[0].id : "";
}

type Read = { rows?: Reservation[]; error?: CalendarError };
const cache = new Map<string, Read & { until: number }>();
export const forgetPms = (hostId: string) => cache.delete(hostId);

async function reservations(host: Host, today: string, fresh: boolean): Promise<Read> {
  const hit = cache.get(host.id);
  if (!fresh && hit && hit.until > Date.now()) return hit;
  let value: Read;
  try {
    value = { rows: await withToken(host, (system, token) => system.reservations(token, today)) };
  } catch (e) {
    value = { error: e instanceof PmsFailure ? { code: "status", status: e.status } : { code: "failed" } };
  }
  if (cache.size > 2000) cache.clear();
  cache.set(host.id, { ...value, until: Date.now() + (value.error ? CACHE_MS / 2 : CACHE_MS) });
  return value;
}

/** This property gets bookings from a calendar link or from the host's system. */
export const isSynced = (host: Pick<Host, "pms">, p: Pick<Property, "calendars" | "pmsListingId">) =>
  Object.values(p.calendars ?? {}).some(Boolean) || !!(host.pms && p.pmsListingId);

/** Every upcoming stay for a host: calendar links and the connected system together. */
export async function syncedStays(host: Host, properties: Property[], today = new Date().toISOString().slice(0, 10), fresh = false): Promise<CalendarResult> {
  const system = systemById(host.pms?.id);
  const mapped = system ? properties.filter((p) => p.pmsListingId) : [];
  const [calendars, api] = await Promise.all([upcomingStays(properties, today, fresh), mapped.length ? reservations(host, today, fresh) : null]);
  if (!api || !system) return calendars;
  return {
    stays: [...calendars.stays, ...toStays(system.id, api.rows ?? [], mapped, today)],
    errors: [...calendars.errors, ...(api.error ? mapped.map((p) => ({ propertyName: p.name, source: system.id, error: api.error! })) : [])],
  };
}
