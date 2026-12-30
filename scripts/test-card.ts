// Run: npx tsx scripts/test-card.ts — the apartment's QR card and the Airbnb reminder.
import assert from "node:assert/strict";
import { CURATED } from "../src/i18n/config";
import { cardNights, cardQuote, cardWorks } from "../src/lib/arrivalCard";
import { guestMessage } from "../src/lib/sendMessage";
import type { Property } from "../src/lib/store";

const today = "2027-01-15";
assert.equal(cardNights("2027-01-15", "2027-01-18", today), 3);
assert.equal(cardNights("2027-01-16", "2027-01-18", today), 2, "arriving tomorrow");
assert.equal(cardNights("2027-01-17", "2027-01-18", today), "acard.err.dates", "too early");
assert.equal(cardNights("2026-12-20", "2027-01-02", today), "acard.err.dates", "left long ago");
assert.equal(cardNights("2027-01-15", "2027-01-15", today), "form.checkoutAfter");
assert.equal(cardNights("2027-02-30", "2027-03-02", today), "q.invalid");
assert.equal(cardNights("", "2027-01-18", today), "q.invalid");

const malta = { id: "p", name: "Sea View", regionId: "mt-all", accommodationTypeId: "apartment", documents: "off", guide: {}, createdAt: "", updatedAt: "" } as Property;
assert.equal(cardWorks(malta), true);
assert.equal(cardQuote(malta, { checkIn: "2027-01-15", nights: 3, adults: 2, childAges: [5] })?.totalCents, 6000, "€10 × 2 adults × 3 nights");
assert.equal(cardWorks({ ...malta, regionId: "nowhere" }), false);

async function main() {
  for (const code of Object.keys(CURATED)) {
    const m = (await import(`../src/i18n/messages/${code}`))[code] as Record<string, string>;
    const { message } = guestMessage({ message: m["send.message"], subject: "", quickMessage: "", quickMessageAnon: "", defaultTax: "", airbnbMessage: m["air.message"], host: "Demo" }, code, { url: "https://app.example.test/p/x", guestName: "", amount: "€60", taxName: "Eco Contribution", checkIn: "2027-01-15", checkOut: "2027-01-18", propertyName: "Sea View", airbnb: true });
    assert.ok(!/https?:|www\.|\{\w+\}/.test(message), `${code}: no link and nothing unfilled`);
    assert.ok(message.includes("€60"), code);
  }
  console.log("QR card and Airbnb reminder: all checks passed");
}
void main();
