// Run: npm test. Plans, property limits and the manager plan, in demo mode with a temporary database.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type Stripe from "stripe";

process.chdir(mkdtempSync(path.join(tmpdir(), "etp-plans-")));
delete process.env.STRIPE_SECRET_KEY;
delete process.env.RESEND_API_KEY;

async function main() {
  const { coverageOf, setManagerProperties, startSubscription } = await import("../src/lib/billing");
  const { propertyLimit } = await import("../src/lib/auth");
  const { managerPriceIn, parsePropertyCount } = await import("../src/lib/pricing");
  const { createHost, getHost, saveProperty, updateHost } = await import("../src/lib/store");

  for (const bad of ["", "3", "0", "-5", "4.5", "1e2", "501", "abc", null, undefined]) assert.equal(parsePropertyCount(bad), null, `count ${bad}`);
  assert.equal(parsePropertyCount("4"), 4);
  assert.equal(parsePropertyCount(" 30 "), 30);
  assert.deepEqual(await managerPriceIn("EUR", "en"), { currency: "EUR", unit: 2.5, stripeUnitAmount: 250, label: "€2.50" });
  assert.ok(Number.isInteger((await managerPriceIn("JPY", "en")).stripeUnitAmount));

  // What Stripe reports → plan and limit.
  const sub = (price: object, quantity: number, metadata = {}) => ({ items: { data: [{ price, quantity }] }, metadata }) as unknown as Stripe.Subscription;
  assert.deepEqual(coverageOf(sub({ lookup_key: "etp_manager_eur_250", currency: "eur", unit_amount: 250 }, 30)), { plan: "manager", propertyLimit: 30, price: { currency: "EUR", amount: 75, months: 1 } });
  assert.deepEqual(coverageOf(sub({ lookup_key: "etp_host_monthly_eur_300", currency: "eur", unit_amount: 300 }, 1, { propertyLimit: "3" })), { plan: undefined, propertyLimit: 3 });
  // Subscribers from before the limit: still unlimited.
  assert.equal(coverageOf(sub({ lookup_key: "etp_host_monthly_eur_300", currency: "eur", unit_amount: 300 }, 1)).propertyLimit, undefined);

  let n = 0;
  const account = async () => {
    const h = await createHost({ name: "Test", email: `t${++n}@example.com`, passwordHash: "x" });
    assert.notEqual(h, "exists");
    return (h as Exclude<typeof h, "exists">).id;
  };
  const get = async (id: string) => (await getHost(id))!;
  const add = async (id: string, count: number) => {
    for (let i = 0; i < count; i++) await saveProperty({ hostId: id, name: `P${i}`, regionId: "mt-all", accommodationTypeId: "x", documents: "off", guide: {} });
  };

  // Host plan: 3 properties.
  const a = await account();
  await startSubscription(await get(a), "monthly");
  assert.equal(propertyLimit(await get(a)), 3);
  // Switch to the manager plan, up, down, and never below what the account has.
  assert.equal(await setManagerProperties(await get(a), 10), "ok");
  assert.equal(propertyLimit(await get(a)), 10);
  assert.equal((await get(a)).subscription.price!.amount, 25);
  assert.equal((await get(a)).subscription.status, "trialing");
  await add(a, 6);
  assert.equal(await setManagerProperties(await get(a), 5), "tooFew");
  assert.equal(await setManagerProperties(await get(a), 6), "ok");
  assert.equal((await get(a)).subscription.price!.amount, 15);
  // Can't drop to the €3 plan with 6 properties, and can't change a cancelling subscription.
  assert.match(await startSubscription(await get(a), "monthly"), /^\/subscribe\?plan=manager&tooFew=6$/);
  await updateHost(a, { subscription: { cancelAtPeriodEnd: true } });
  assert.equal(await setManagerProperties(await get(a), 8), "unavailable");

  // Manager plan straight from sign-up.
  const b = await account();
  await startSubscription(await get(b), "manager", 12);
  assert.equal(propertyLimit(await get(b)), 12);
  assert.equal((await get(b)).subscription.price!.amount, 30);

  // An older account (no limit stored) with many properties keeps them.
  const c = await account();
  await updateHost(c, { subscription: { status: "active" } });
  await add(c, 7);
  assert.equal(propertyLimit(await get(c)), null);

  // Rooms: not counted, and always with their property's location and licence.
  const { ownProperties } = await import("../src/lib/rooms");
  const { listProperties } = await import("../src/lib/store");
  const d = await account();
  const unit = { hostId: d, accommodationTypeId: "x", documents: "off" as const, guide: {} };
  const hotel = await saveProperty({ ...unit, name: "Hotel", regionId: "mt-all", licenceNumber: "H/1" });
  for (let i = 0; i < 20; i++) await saveProperty({ ...unit, name: `Room ${i}`, regionId: "it-rome", roomOf: hotel.id });
  let all = await listProperties(d);
  assert.equal(all.length, 21);
  assert.equal(ownProperties(all).length, 1);
  assert.ok(all.every((p) => p.regionId === "mt-all" && p.licenceNumber === "H/1"));
  await saveProperty({ ...hotel, licenceNumber: "H/2" });
  all = await listProperties(d);
  assert.ok(all.every((p) => p.licenceNumber === "H/2"));
  // A room whose property is gone, or that points at itself or another room, counts as a property.
  assert.equal(ownProperties([{ id: "a", roomOf: "gone" }, { id: "b", roomOf: "b" }, { id: "c", roomOf: "a" }]).length, 3);

  // Deleting a property keeps its licence number and type on its past stays (tax exports).
  const { createPayment, deleteProperty, listPayments } = await import("../src/lib/store");
  const quote = { regionId: "mt-all", checkIn: "2026-11-01", childAges: [], lines: [] } as never;
  await createPayment({ hostId: d, guestName: "Zoë Müller", guestEmail: "z@example.com", propertyId: hotel.id, propertyName: "Hotel", quote });
  const { maltaRows } = await import("../src/lib/maltaExport");
  await deleteProperty(hotel.id, d);
  const kept = await listPayments(d);
  assert.equal(maltaRows(kept, await listProperties(d), "2026-10-01", "2026-12-31")[0].licence, "H/2");

  // Malta returns: quarterly up to Q4 2026, monthly from January 2027.
  const { periodRange, recentPeriods } = await import("../src/lib/maltaExport");
  assert.deepEqual(recentPeriods("2026-12-26", 5), ["2026-Q4", "2026-Q3", "2026-Q2", "2026-Q1", "2025-Q4"]);
  assert.deepEqual(recentPeriods("2027-02-10", 4), ["2027-02", "2027-01", "2026-Q4", "2026-Q3"]);
  assert.deepEqual(recentPeriods("2028-01-01", 2), ["2028-01", "2027-12"]);
  assert.deepEqual(periodRange("2026-Q4"), { from: "2026-10-01", to: "2026-12-31" });
  assert.deepEqual(periodRange("2027-02"), { from: "2027-02-01", to: "2027-02-28" });
  assert.deepEqual(periodRange("2028-02"), { from: "2028-02-01", to: "2028-02-29" });
  assert.equal(periodRange("2027-13"), null);

  // The payments list: search ignores accents and case, each payment is in one group, pages stay in range.
  const { groupOf, matchesSearch, pageOf } = await import("../src/lib/paymentFilter");
  assert.ok(matchesSearch(kept[0], "zoe MULLER hotel"));
  assert.ok(!matchesSearch(kept[0], "zoe smith"));
  assert.deepEqual([{ status: "pending" }, { status: "pending", reportedPaidAt: "x" }, { status: "paid_offline" }, { status: "refunded", reportedPaidAt: "x" }].map((p) => groupOf(p as never)), ["waiting", "confirm", "paid", "refunded"]);
  const sixty = Array.from({ length: 60 }, (_, i) => i);
  assert.deepEqual([pageOf(sixty, 3).rows.length, pageOf(sixty, 99).page, pageOf(sixty, NaN).page, pageOf([], 1).from], [10, 3, 1, 0]);

  console.log("✓ plan and property limit tests passed");
}
main().catch((e) => { console.error(e); process.exit(1); });
