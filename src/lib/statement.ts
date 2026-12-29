// "Match bank statement": the host uploads the CSV export from their bank (BOV, Revolut, HSBC,
// Wise… any bank). Each waiting payment has its own reference (ETP-XXXXXX) that the guest puts in the
// transfer description; we look for it in the statement and check the amount. The statement is
// read in memory and never stored.
import { currencyDecimals } from "./currencies";
import { paymentReference } from "./payMethods";
import type { PaymentRecord } from "./store";

/** Split CSV / TSV / semicolon-separated text into rows of cells (handles quotes). */
export function parseCsv(text: string, separator?: string): string[][] {
  const clean = text.replace(/^﻿/, "");
  const first = clean.split(/\r?\n/).slice(0, 5).join("\n");
  const counts = { ",": 0, ";": 0, "\t": 0 } as Record<string, number>;
  for (const ch of first) if (ch in counts) counts[ch]++;
  const sep = separator ?? (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][1] ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] : ",");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

/** Numbers in a cell, understanding 1,234.56 / 1.234,56 / 18,00 / -18.00 / €18. */
export function amountsIn(cell: string): number[] {
  const out: number[] = [];
  for (const m of cell.matchAll(/-?\d[\d.,\s ']*/g)) {
    let s = m[0].replace(/[\s ']/g, "").replace(/[.,]$/, "");
    if (!s || s === "-") continue;
    const lastDot = s.lastIndexOf("."), lastComma = s.lastIndexOf(",");
    const dec = Math.max(lastDot, lastComma);
    if (dec > -1 && s.length - dec - 1 <= 2 && s.length - dec - 1 > 0) {
      s = s.slice(0, dec).replace(/[.,]/g, "") + "." + s.slice(dec + 1);
    } else s = s.replace(/[.,]/g, "");
    const n = Number(s);
    if (Number.isFinite(n)) out.push(Math.abs(n));
  }
  return out;
}

const DATES = [
  /\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}(?=\D|$)/g, // 2026-12-20
  /\b\d{1,2}[-/.]\d{1,2}[-/.](?:\d{4}|\d{2})\b/g, // 20/12/2026, 20.12.26
  /\b\d{1,2}[\s-]\p{L}{3,10}\.?[\s-]\d{2,4}\b/gu, // 20 Dec 2026
  /\b\p{L}{3,10}\.? \d{1,2},? \d{4}\b/gu, // Dec 20, 2026
  /\d{1,2}:\d{2}(?::\d{2})?/g,
];
/**
 * The amounts a statement line could be for. Digits in the date or in the payment reference are not amounts:
 * "2026-12-20" must never look like a payment of 12. When the line has cells that hold just a number, only those count.
 */
export function lineAmounts(cells: string[], reference: string): number[] {
  const ref = new RegExp(reference.replace(/[^A-Za-z0-9]/g, "").split("").join("[^A-Za-z0-9]*"), "gi");
  const rest = cells.map((c) => DATES.reduce((x, d) => x.replace(d, " "), c.replace(ref, " ")));
  const plain = rest.filter((c) => /\d/.test(c) && /^\W*(?:\p{L}{1,3}\W*)?[\d.,\s '\u2019-]+\W*(?:\p{L}{1,3}\W*)?$/u.test(c));
  return (plain.length ? plain : rest).flatMap(amountsIn);
}

const refKey = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

export type StatementMatch = {
  id: string;
  guest: string;
  reference: string;
  amountCents: number;
  currency: string;
  /** The statement line it was found in (trimmed), so the host can see why it matched. */
  line: string;
  /** "ok" = reference and amount match; "amount" = reference found but the amount differs. */
  kind: "ok" | "amount";
  foundAmounts?: number[];
};

/** Find each waiting payment's reference in the statement rows and check the amount. */
export function matchStatement(rows: string[][], waiting: PaymentRecord[]): StatementMatch[] {
  const lines = rows.map((r) => ({ cells: r, key: refKey(r.join(" ")), text: r.map((c) => c.trim()).filter(Boolean).join(" · ") }));
  const out: StatementMatch[] = [];
  for (const p of waiting) {
    const ref = paymentReference(p);
    const key = refKey(ref);
    const hit = lines.filter((l) => l.key.includes(key));
    if (!hit.length) continue;
    const decimals = currencyDecimals(p.quote.currency);
    const want = p.quote.totalCents / 100; // totalCents is always stored in hundredths
    const exact = hit.find((l) => lineAmounts(l.cells, ref).some((n) => Math.abs(n - want) < 0.5 / 10 ** decimals));
    const line = exact ?? hit[0];
    out.push({
      id: p.id,
      guest: p.guestName || p.guestEmail || "—",
      reference: ref,
      amountCents: p.quote.totalCents,
      currency: p.quote.currency,
      line: line.text.slice(0, 220),
      kind: exact ? "ok" : "amount",
      ...(exact ? {} : { foundAmounts: [...new Set(lineAmounts(line.cells, ref))].filter((n) => n > 0).slice(0, 6) }),
    });
  }
  return out;
}
