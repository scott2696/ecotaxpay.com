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
