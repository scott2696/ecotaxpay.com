// Hostaway bookings → stays with the right party size. Run: npx tsx scripts/test-hostaway.ts
import assert from "node:assert/strict";
import { reservationsToStays, suggestListing, type HostawayReservation } from "../src/lib/hostaway";

const props = [{ id: "p1", name: "Sea View", hostawayListingId: "40160" }, { id: "p2", name: "Harbour" }];
const base: HostawayReservation = { id: 1, listingMapId: 40160, channelId: 2018, status: "new", guestName: " Ana ", arrivalDate: "2027-02-01", departureDate: "2027-02-05", adults: 3, children: 1, infants: null, numberOfGuests: 4 };
const one = (r: Partial<HostawayReservation>) => reservationsToStays([{ ...base, ...r }], props, "2026-12-30")[0];

const s = one({});
assert.deepEqual([s.propertyId, s.nights, s.channel, s.guestName, s.party], ["p1", 4, "airbnb", "Ana", { adults: 3, children: 1, infants: 0 }]);
assert.equal(one({ status: "modified", channelId: 2005 }).channel, "booking");
for (const status of ["cancelled", "inquiry", "pending", "ownerStay", "expired", "awaitingPayment"]) assert.equal(one({ status }), undefined, status);
assert.equal(one({ listingMapId: 9 }), undefined); // a listing the host didn't match
assert.equal(one({ isDatesUnspecified: 1 }), undefined);
assert.equal(one({ departureDate: "2026-12-01", arrivalDate: "2026-11-28" }), undefined); // over
assert.deepEqual(one({ adults: null, children: null, numberOfGuests: 5 }).party, { adults: 5, children: 0, infants: 0 });
assert.equal(one({ adults: null, children: 2, numberOfGuests: 5 }).party, undefined); // unclear: ask the guest
assert.equal(one({ channelId: 2015, adults: 1, children: null }).party, undefined); // came from an iCal link: not a real count

const ls = [{ id: "1", name: "Séa  view" }, { id: "2", name: "Harbour" }, { id: "3", name: "harbour" }];
assert.equal(suggestListing("Sea View", ls), "1");
assert.equal(suggestListing("Harbour", ls), ""); // two candidates: the host chooses
console.log("hostaway: ok");
