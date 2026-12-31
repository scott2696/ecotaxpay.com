// Ad attribution rules (src/lib/adSource.ts). Run: npx tsx scripts/test-adsource.ts
import assert from "node:assert/strict";
import { adSource, signupFromWith } from "../src/lib/adSource";
import { trialDaysFor } from "../src/lib/partners";

const q = (s: string) => new URLSearchParams(s);
assert.equal(adSource(q("from=ad-google-malta")), "ad-google-malta");
assert.equal(adSource(q("from=partner-malta-short-lets")), "partner-malta-short-lets");
assert.equal(adSource(q("from=Ad Meta/Managers")), "ad-meta-managers");
assert.equal(adSource(q("from=2026-01")), null); // date filters are not sources
assert.equal(adSource(q("utm_source=google&utm_medium=cpc&utm_campaign=Malta 2027")), "utm-google-malta-2027");
assert.equal(adSource(q("utm_source=newsletter")), "utm-newsletter");
assert.equal(adSource(q("gclid=abc123")), "ad-google");
assert.equal(adSource(q("fbclid=xyz")), "facebook");
assert.equal(adSource(q("from=ad-meta&gclid=abc")), "ad-meta"); // explicit from wins
assert.equal(adSource(q("plan=monthly")), null);
assert.equal(adSource(q(`from=a${"b".repeat(100)}`))?.length, 60);

assert.equal(signupFromWith("dest-hosts-barcelona", "ad-google"), "ad-google");
assert.equal(signupFromWith(null, "ad-google"), "ad-google");
assert.equal(signupFromWith("partner-property-managers", "ad-google"), "partner-property-managers");
assert.equal(signupFromWith("dest-hosts-barcelona", null), "dest-hosts-barcelona");
// Free trial: 30 days for everyone, managers' page included; 60 only through a real partner's link.
assert.equal(trialDaysFor(undefined), 30);
assert.equal(trialDaysFor("partner-property-managers"), 30);
assert.equal(trialDaysFor("partner-malta-short-lets"), 60);
console.log("adSource: all checks passed");
