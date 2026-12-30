// https://api.hostaway.com/documentation — the host makes a key under Settings → Hostaway API.
import { baseUrl, clean, day, expiresIn, MAX_PAGES, partyOf, PmsFailure, readJson, type Pms, type Reservation } from "./types";

const base = () => baseUrl("hostaway", "https://api.hostaway.com/v1");
const PAGE = 500;

/** Hostaway's channel ids → our platform ids. */
const CHANNELS: Record<number, string> = { 2018: "airbnb", 2005: "booking", 2002: "vrbo", 2009: "vrbo", 2010: "vrbo", 2007: "expedia", 2016: "tripadvisor" };
/** Channels fed by an iCal link carry no real guest count. */
const ICAL = new Set([2009, 2010, 2015, 2016]);
/** Not enquiries, requests, cancellations or the owner's own stays. */
const BOOKED = new Set(["new", "modified"]);

export type Row = {
  id: number; listingMapId: number; channelId?: number | null; status?: string | null; guestName?: string | null;
  arrivalDate?: string | null; departureDate?: string | null; isDatesUnspecified?: number | null;
  numberOfGuests?: number | null; adults?: number | null; children?: number | null; infants?: number | null;
};

export const toReservation = (r: Row): Reservation[] =>
  !BOOKED.has(String(r.status)) || r.isDatesUnspecified
    ? []
    : [{
        id: String(r.id), listings: [String(r.listingMapId)], checkIn: day(r.arrivalDate), checkOut: day(r.departureDate),
        channel: CHANNELS[Number(r.channelId)], guestName: clean(r.guestName),
        noChat: ICAL.has(Number(r.channelId)) || undefined,
        party: ICAL.has(Number(r.channelId)) ? undefined : partyOf(r.adults, r.children, r.infants, r.numberOfGuests),
      }];

async function pages<T>(path: string, token: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await readJson<{ status?: string; result?: T[] }>(`${base()}${path}${path.includes("?") ? "&" : "?"}limit=${PAGE}&offset=${page * PAGE}`, { headers: { Authorization: `Bearer ${token}` } });
    if (data.status !== "success" || !Array.isArray(data.result)) throw new PmsFailure(502);
    out.push(...data.result);
    if (data.result.length < PAGE) break;
  }
  return out;
}

const signIn: Pms["signIn"] = async ({ account, key }) => {
  const d = await readJson<{ access_token?: string; expires_in?: number }>(`${base()}/accessTokens`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: account, client_secret: key, scope: "general" }),
  });
  if (!d.access_token) throw new PmsFailure(502);
  return { key, token: d.access_token, expires: expiresIn(d.expires_in) };
};

export const hostaway: Pms = {
  id: "hostaway",
  valid: ({ account, key }) => /^\d{1,12}$/.test(account) && /^[\w-]{16,256}$/.test(key),
  signIn,
  renew: signIn,
  listings: async (token) => (await pages<{ id: number; name?: string; internalListingName?: string }>("/listings", token)).map((l) => ({ id: String(l.id), name: clean(l.internalListingName || l.name || l.id, 160) })),
  async send(token, { id, channel }, body) {
    const headers = { Authorization: `Bearer ${token}` };
    const found = await readJson<{ result?: { id: number }[] }>(`${base()}/reservations/${encodeURIComponent(id)}/conversations`, { headers });
    const chat = found.result?.[0]?.id;
    if (!chat) throw new PmsFailure(404);
    // "channel" = the booking site's own chat; direct bookings only have email.
    const sent = await readJson<{ status?: string; result?: { status?: string } }>(`${base()}/conversations/${chat}/messages`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ body, communicationType: channel && channel !== "hostaway" ? "channel" : "email" }),
    });
    if (sent.status !== "success" || sent.result?.status === "failed") throw new PmsFailure(422);
  },
  reservations: async (token, today) => (await pages<Row>(`/reservations?departureStartDate=${today}`, token)).flatMap(toReservation),
};
