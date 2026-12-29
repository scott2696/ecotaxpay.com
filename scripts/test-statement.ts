// Bank statement matching: only a line with the guest's reference AND the right amount may be ticked.
import assert from "node:assert/strict";
import { paymentReference } from "../src/lib/payMethods";
import { matchStatement, parseCsv } from "../src/lib/statement";
import type { PaymentRecord } from "../src/lib/store";

const pay = (id: string, cents: number, currency = "EUR") => ({ id, guestName: "G", guestEmail: "", quote: { totalCents: cents, currency } }) as unknown as PaymentRecord;
const p = pay("w7ebu9abcdefghij", 1200);
const ref = paymentReference(p);
const kind = (line: string, x = p) => matchStatement(parseCsv(`Date,Description,Amount\n${line}`), [x])[0]?.kind;

for (const d of ["2026-12-21", "21/12/2026", "12/21/2026", "21.12.26", "12 Dec 2026", "12-Dec-2026", '"Dec 12, 2026"', "2026-12-21 12:12:00", "2026-12-21T12:12:00Z"]) {
  assert.equal(kind(`${d},Transfer ${ref},1.00`), "amount", `wrong amount, date ${d}`);
  assert.equal(kind(`${d},Transfer ${ref},12.00`), "ok", `right amount, date ${d}`);
}
for (const a of ["12", "€12.00", "12.00 EUR", "EUR 12.00", "+12.00", '"12,00"', '"12,00 €"', "-12.00"]) assert.equal(kind(`2026-11-02,${ref},${a}`), "ok", a);
assert.equal(kind(`2026-11-02,Flat 12 Tower Road ${ref},1.00`), "amount", "a house number is not the amount");
assert.equal(kind(`2026-11-02,${ref.replace("-", " ").toLowerCase()} thanks,12.00`), "ok", "reference typed loosely");
assert.equal(kind(`2026-11-02,Someone else,12.00`), undefined, "no reference, no match");
assert.equal(matchStatement(parseCsv(`Received 12.00 EUR from G ref ${ref}`), [p])[0].kind, "ok", "all in one cell");
const digits = pay("12ab34xxxxxxxxxx", 1200);
assert.equal(kind(`2026-11-02,${paymentReference(digits)},5.00`, digits), "amount", "digits in the reference are not the amount");
const big = pay("w7ebu9abcdefghij", 123456);
for (const a of ['"1,234.56"', '"1.234,56"', "1 234.56", "1234.56"]) assert.equal(kind(`2026-11-02,${ref},${a}`, big), "ok", a);
console.log("✓ bank statement matching tests passed");
