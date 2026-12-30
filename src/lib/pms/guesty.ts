// https://open-api-docs.guesty.com — the host makes a client id and secret under Integrations.
// Guesty hands out at most five tokens a day per key, so a token is kept for its full 24 hours.
import { baseUrl, clean, day, expiresIn, MAX_PAGES, partyOf, PmsFailure, readJson, type Pms, type Reservation } from "./types";

const base = () => baseUrl("guesty", "https://open-api.guesty.com");
const PAGE = 100;
/** "reserved" is only a hold that can run out, so it is left out until confirmed. */
const BOOKED = ["confirmed", "checked_in"];

export type Row = {
  reservationId: string; status?: string; source?: string; channel?: string; checkInDateLocalized?: string; checkOutDateLocalized?: string;
  stay?: { listingId?: string; parentListingId?: string; guestsCount?: number; numberOfGuests?: { numberOfAdults?: number; numberOfChildren?: number; numberOfInfants?: number } }[];
};

const platform = (r: Row) => {
  const s = `${r.source ?? ""} ${r.channel ?? ""}`.toLowerCase();
  return /airbnb/.test(s) ? "airbnb" : /booking\.?com/.test(s) ? "booking" : /vrbo|homeaway/.test(s) ? "vrbo" : /expedia/.test(s) ? "expedia" : /agoda/.test(s) ? "agoda" : undefined;
};

export const toReservation = (r: Row): Reservation[] => {
  const first = r.stay?.[0];
  if (!BOOKED.includes(String(r.status)) || !first) return [];
  const g = first.numberOfGuests;
  return [{
    id: r.reservationId, listings: [first.listingId, first.parentListingId].filter((x): x is string => !!x), checkIn: day(r.checkInDateLocalized), checkOut: day(r.checkOutDateLocalized),
    channel: platform(r), party: /ical/i.test(`${r.source} ${r.channel}`) ? undefined : partyOf(g?.numberOfAdults, g?.numberOfChildren, g?.numberOfInfants, first.guestsCount),
  }];
};

async function pages<T>(path: string, token: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { results } = await readJson<{ results?: T[] }>(`${base()}/v1${path}&limit=${PAGE}&skip=${page * PAGE}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!Array.isArray(results)) throw new PmsFailure(502);
    out.push(...results);
    if (results.length < PAGE) break;
  }
  return out;
}

const signIn: Pms["signIn"] = async ({ account, key }) => {
  const d = await readJson<{ access_token?: string; expires_in?: number }>(`${base()}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "open-api", client_id: account, client_secret: key }),
  });
  if (!d.access_token) throw new PmsFailure(502);
  return { key, token: d.access_token, expires: expiresIn(d.expires_in) };
};

export const guesty: Pms = {
  id: "guesty",
  valid: ({ account, key }) => /^[\w.-]{8,200}$/.test(account) && /^[\w.~+/=-]{16,400}$/.test(key),
  signIn,
  renew: signIn,
  listings: async (token) => (await pages<{ _id: string; nickname?: string; title?: string }>("/listings?fields=nickname%20title&sort=_id", token)).map((l) => ({ id: l._id, name: clean(l.nickname || l.title || l._id, 160) })),
  reservations: async (token, today) => (await pages<Row>(`/reservations-v3/search?filter[status]=${BOOKED.join(",")}&filter[checkOut][gte]=${today}&sort=_id`, token)).flatMap(toReservation),
};
