// Bookings from property management systems → stays with the right party size. Run: npx tsx scripts/test-pms.ts
import assert from "node:assert/strict";
import { isApiStay, suggestListing, systemById, toStays } from "../src/lib/pms";
import * as beds24 from "../src/lib/pms/beds24";
import * as guesty from "../src/lib/pms/guesty";
import * as hostaway from "../src/lib/pms/hostaway";

const today = "2026-12-30";
const props = [{ id: "p1", name: "Sea View", pmsListingId: "40160" }, { id: "p2", name: "Harbour" }];

// Hostaway
const h: hostaway.Row = { id: 1, listingMapId: 40160, channelId: 2018, status: "new", guestName: " Ana ", arrivalDate: "2027-02-01", departureDate: "2027-02-05", adults: 3, children: 1, infants: null, numberOfGuests: 4 };
const ho = (r: Partial<hostaway.Row>) => toStays("hostaway", hostaway.toReservation({ ...h, ...r }), props, today)[0];
const s = ho({});
assert.deepEqual([s.propertyId, s.nights, s.channel, s.guestName, s.party, s.uid], ["p1", 4, "airbnb", "Ana", { adults: 3, children: 1, infants: 0 }, "api-1"]);
assert.equal(ho({ status: "modified", channelId: 2005 }).channel, "booking");
for (const status of ["cancelled", "inquiry", "pending", "ownerStay", "expired", "awaitingPayment"]) assert.equal(ho({ status }), undefined, status);
assert.equal(ho({ listingMapId: 9 }), undefined); // a listing the host didn't match
assert.equal(ho({ isDatesUnspecified: 1 }), undefined);
assert.equal(ho({ departureDate: null }), undefined);
assert.equal(ho({ departureDate: "2026-12-01", arrivalDate: "2026-11-28" }), undefined); // over
assert.deepEqual(ho({ adults: null, children: null, numberOfGuests: 5 }).party, { adults: 5, children: 0, infants: 0 });
assert.equal(ho({ adults: null, children: 2, numberOfGuests: 5 }).party, undefined); // unclear: ask the guest
assert.equal(ho({ channelId: 2015, adults: 1, children: null }).party, undefined); // from an iCal link: not a real count

// Guesty
const g: guesty.Row = { reservationId: "65aff36cbf774b59c718a0c7", status: "confirmed", source: "Booking.com", channel: "bookingCom", checkInDateLocalized: "2027-02-01", checkOutDateLocalized: "2027-02-03", stay: [{ listingId: "u1", parentListingId: "40160", guestsCount: 4, numberOfGuests: { numberOfAdults: 2, numberOfChildren: 1, numberOfInfants: 1 } }] };
const gu = (r: Partial<guesty.Row>) => toStays("guesty", guesty.toReservation({ ...g, ...r }), props, today)[0];
assert.deepEqual([gu({}).channel, gu({}).nights, gu({}).party, gu({}).guestName], ["booking", 2, { adults: 2, children: 1, infants: 1 }, undefined]);
for (const status of ["reserved", "inquiry", "canceled", "declined", "expired", "awaiting_payment"]) assert.equal(gu({ status }), undefined, status);
assert.equal(gu({ source: "manual", channel: "manual" }).channel, "guesty");
assert.deepEqual(gu({ stay: [{ listingId: "40160", guestsCount: 3 }] }).party, { adults: 3, children: 0, infants: 0 });
assert.equal(gu({ stay: [] }), undefined);

// Beds24
const b: beds24.Row = { id: 7, roomId: 40160, propertyId: 1, status: "confirmed", channel: "airbnb", arrival: "2027-02-01", departure: "2027-02-02", numAdult: 2, numChild: 1, firstName: "Tom", lastName: "Reed" };
const be = (r: Partial<beds24.Row>) => toStays("beds24", beds24.toReservation({ ...b, ...r }), props, today)[0];
assert.deepEqual([be({}).channel, be({}).guestName, be({}).party], ["airbnb", "Tom Reed", { adults: 2, children: 1, infants: 0 }]);
for (const status of ["cancelled", "request", "black", "inquiry"]) assert.equal(be({ status }), undefined, status);
for (const channel of ["airbnbical", "vrboical", "icalimport2", "googlecal"]) assert.equal(be({ channel }).party, undefined, channel);
assert.deepEqual(beds24.toListings([{ id: 1, name: "Loft", roomTypes: [{ id: 5, name: "Double" }] }, { id: 2, name: "House", roomTypes: [{ id: 6, name: "A" }, { id: 7, name: "B" }] }]), [{ id: "5", name: "Loft" }, { id: "6", name: "House · A" }, { id: "7", name: "House · B" }]);

assert.equal(systemById("constructor"), undefined);
assert.ok(isApiStay({ source: "beds24", uid: "api-1" }) && !isApiStay({ source: "beds24", uid: "x@beds24" }) && !isApiStay({ source: "airbnb", uid: "api-1" }));
const ls = [{ id: "1", name: "Séa  view" }, { id: "2", name: "Harbour" }, { id: "3", name: "harbour" }];
assert.equal(suggestListing("Sea View", ls), "1");
assert.equal(suggestListing("Harbour", ls), ""); // two candidates: the host chooses
console.log("pms: ok");

// Automatic messages: who hears from us today
import { dueStays } from "../src/lib/autoMessages";
type Args = Parameters<typeof dueStays>;
const stay = (o: Partial<Args[1][number]> = {}): Args[1][number] => ({ propertyId: "p1", propertyName: "Sea View", source: "hostaway", uid: "api-1", key: "p1|hostaway|api-1", checkIn: "2027-01-02", checkOut: "2027-01-05", nights: 3, channel: "booking", ...o });
const hostWith = (o: Partial<Args[0]> = {}): Args[0] => ({ pms: { id: "hostaway", account: "1", secret: "", token: "", tokenExpires: "", connectedAt: "" }, autoMessages: { days: 3, lang: "en" }, ...o });
const due = (s: Args[1][number], h = hostWith(), pay: Args[2] = []) => dueStays(h, [s], pay, today).length;
const link = (o = {}) => [{ id: "x", propertyId: "p1", status: "pending", quote: { checkIn: "2027-01-02" }, ...o }] as Args[2];
assert.equal(due(stay()), 1); // exactly 3 days before
assert.equal(due(stay({ checkIn: "2027-01-03" })), 0); // 4 days: not yet
assert.equal(due(stay({ checkIn: "2027-01-03" }), hostWith({ autoMessages: { days: 5, lang: "en" } })), 1);
assert.equal(due(stay({ checkIn: today })), 1); // late booking
assert.equal(due(stay({ checkIn: "2026-12-29" })), 0); // already here
assert.equal(due(stay(), hostWith({ autoMessages: undefined })), 0);
assert.equal(due(stay(), hostWith({ pms: undefined })), 0); // no connected system: never
assert.equal(due(stay({ channel: "airbnb" })), 0); // Airbnb only when the host chose it
assert.equal(due(stay({ channel: "airbnb" }), hostWith({ autoMessages: { days: 3, lang: "en", airbnb: true } })), 1);
for (const o of [{ missing: true }, { noChat: true }, { source: "airbnb", uid: "x" }, { source: "guesty" }]) assert.equal(due(stay(o)), 0, JSON.stringify(o));
assert.equal(due(stay(), hostWith(), link()), 0); // the host already made a link
assert.equal(due(stay(), hostWith(), link({ status: "refunded" })), 1);
const told = (state: "sending" | "sent" | "failed" | "price", tries = 1) => hostWith({ autoSent: { "p1|hostaway|api-1": { state, at: "", paymentId: "x", tries } } });
for (const state of ["sending", "sent", "price"] as const) assert.equal(due(stay(), told(state), link()), 0, state); // never twice
assert.equal(due(stay(), told("failed"), link()), 1); // refused: try again with the same link
assert.equal(due(stay(), told("failed", 3), link()), 0);
console.log("auto messages: ok");

// The host's own wording
import { guestMessage, ownTextProblem, withOwnText } from "../src/lib/sendMessage";
assert.equal(ownTextProblem("Hi {name}, pay here: {url}"), null);
assert.equal(ownTextProblem("Hi {name}"), "auto.err.link");
for (const bad of ["{amount}", "{Name}", "{ name }", "{}"]) assert.equal(ownTextProblem(`${bad} {url}`), "auto.err.field", bad);
assert.equal(ownTextProblem("{url}" + "x".repeat(2000)), "auto.err.long");
const base = { message: "ours", messageNoAmount: "ours", subject: "", quickMessage: "", quickMessageAnon: "", defaultTax: "tax" };
const facts = { url: "U", guestName: "Ana Lopez", amount: "€60", taxName: "Eco", checkIn: "2027-01-02", checkOut: "2027-01-05", propertyName: "Sea View" };
const mine = withOwnText(base, "Hi {name}, {property} {from}-{to} {tax}: {url}");
assert.equal(guestMessage(mine, "en", facts).message, "Hi Ana, Sea View 2 January-5 January Eco: U");
assert.equal(guestMessage(mine, "en", { ...facts, guestName: "", amount: "" }).message, "Hi, Sea View 2 January-5 January Eco: U");
console.log("own message: ok");
