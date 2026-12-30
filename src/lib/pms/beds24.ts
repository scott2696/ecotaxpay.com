// https://wiki.beds24.com/index.php/Category:API_V2 — the host makes an invite code for us (valid 24 hours,
// used once). We swap it for a refresh token, which lapses if it goes unused for 30 days.
import { baseUrl, clean, day, expiresIn, MAX_PAGES, partyOf, PmsFailure, readJson, type Listing, type Pms, type Reservation } from "./types";

const base = () => baseUrl("beds24", "https://api.beds24.com/v2");
const CHANNELS: Record<string, string> = { airbnb: "airbnb", airbnbical: "airbnb", booking: "booking", vrbo: "vrbo", vrboical: "vrbo", expedia: "expedia", agoda: "agoda", hometogo: "hometogo", tripadvisorrentals: "tripadvisor" };
/** Bookings copied from a calendar link: their guest count is only a default. */
const ICAL = /ical|^googlecal$/;
const BOOKED = ["confirmed", "new"];

export type Row = { id: number; propertyId?: number; roomId?: number; status?: string; channel?: string; arrival?: string; departure?: string; numAdult?: number; numChild?: number; firstName?: string; lastName?: string };

export const toReservation = (r: Row): Reservation[] =>
  !BOOKED.includes(String(r.status))
    ? []
    : [{
        id: String(r.id), listings: [String(r.roomId)], checkIn: day(r.arrival), checkOut: day(r.departure),
        channel: CHANNELS[String(r.channel)], guestName: clean([r.firstName, r.lastName].filter(Boolean).join(" ")),
        // Beds24 can only write to guests who booked on a booking site.
        noChat: ICAL.test(String(r.channel)) || !CHANNELS[String(r.channel)] || undefined,
        party: ICAL.test(String(r.channel)) ? undefined : partyOf(r.numAdult, r.numChild, 0),
      }];

/** Beds24 books rooms, so each room is a choice; a property with one room is shown by its own name. */
export const toListings = (rows: { id: number; name?: string; roomTypes?: { id: number; name?: string }[] }[]): Listing[] =>
  rows.flatMap((p) => (p.roomTypes ?? []).map((r) => ({ id: String(r.id), name: clean(p.roomTypes!.length === 1 ? p.name || r.name : [p.name, r.name].filter(Boolean).join(" · "), 160) })));

async function pages<T>(path: string, token: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const d = await readJson<{ success?: boolean; data?: T[]; pages?: { nextPageExists?: boolean } }>(`${base()}${path}&page=${page}`, { headers: { token } });
    if (!d.success || !Array.isArray(d.data)) throw new PmsFailure(502);
    out.push(...d.data);
    if (!d.pages?.nextPageExists) break;
  }
  return out;
}

export const beds24: Pms = {
  id: "beds24",
  valid: ({ key }) => /^[\w+/=.-]{16,1000}$/.test(key),
  async signIn({ key }) {
    const d = await readJson<{ token?: string; expiresIn?: number; refreshToken?: string }>(`${base()}/authentication/setup`, { headers: { code: key, deviceName: "Eco Tax Pay" } });
    if (!d.token || !d.refreshToken) throw new PmsFailure(502);
    return { key: d.refreshToken, token: d.token, expires: expiresIn(d.expiresIn) };
  },
  async renew({ key }) {
    const d = await readJson<{ token?: string; expiresIn?: number }>(`${base()}/authentication/token`, { headers: { refreshToken: key } });
    if (!d.token) throw new PmsFailure(502);
    return { key, token: d.token, expires: expiresIn(d.expiresIn) };
  },
  listings: async (token) => toListings(await pages("/properties?includeAllRooms=true", token)),
  async send(token, { id }, message) {
    const done = await readJson<{ success?: boolean }[]>(`${base()}/bookings/messages`, {
      method: "POST",
      headers: { token, "Content-Type": "application/json" },
      body: JSON.stringify([{ bookingId: Number(id), message }]),
    });
    if (!done[0]?.success) throw new PmsFailure(422);
  },
  // Beds24 returns departures "after" the date given, so ask from the day before; ended stays are dropped later.
  reservations: async (token, today) => {
    const from = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    return (await pages<Row>(`/bookings?${BOOKED.map((s) => `status=${s}`).join("&")}&departureFrom=${from}`, token)).flatMap(toReservation);
  },
};
