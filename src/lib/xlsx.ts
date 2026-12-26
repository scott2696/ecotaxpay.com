// Reads the first sheet of an Excel file (.xlsx) as rows of text. Just enough for importing a list:
// a .xlsx is a zip of XML files, and Node can already unzip, so no extra package is needed.
import { inflateRawSync } from "node:zlib";

const MAX_XML = 12_000_000; // unpacked size per part: a list of properties is far smaller
const MAX_COLUMNS = 60;

/** One file out of the zip, unpacked. */
function unzip(zip: Buffer): (name: string) => string | null {
  // The list of files is at the end of the zip.
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error("not a zip");
  const files = new Map<string, { method: number; size: number; at: number }>();
  let at = zip.readUInt32LE(end + 16);
  for (let n = zip.readUInt16LE(end + 10); n > 0 && zip.readUInt32LE(at) === 0x02014b50; n--) {
    const nameLength = zip.readUInt16LE(at + 28);
    const name = zip.toString("utf8", at + 46, at + 46 + nameLength);
    files.set(name, { method: zip.readUInt16LE(at + 10), size: zip.readUInt32LE(at + 20), at: zip.readUInt32LE(at + 42) });
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return (name) => {
    const f = files.get(name);
    if (!f) return null;
    const start = f.at + 30 + zip.readUInt16LE(f.at + 26) + zip.readUInt16LE(f.at + 28);
    const data = zip.subarray(start, start + f.size);
    return (f.method === 0 ? data : inflateRawSync(data, { maxOutputLength: MAX_XML })).toString("utf8");
  };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|(amp|lt|gt|quot|apos));/gi, (all, hex, dec, name) => {
    if (name) return ENTITIES[name.toLowerCase()];
    const code = parseInt(hex ?? dec, hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

type Handler = { open?: (tag: string, attrs: string) => void; close?: (tag: string) => void; text?: (s: string) => void };
/** Walk through the tags once, start to end. */
function walk(xml: string, on: Handler) {
  for (const m of xml.matchAll(/<(\/?)(?:\w+:)?(\w+)([^<>]*)>|([^<]+)/g)) {
    if (m[4] !== undefined) on.text?.(m[4]);
    else if (m[1]) on.close?.(m[2]);
    else {
      on.open?.(m[2], m[3]);
      if (m[3].endsWith("/")) on.close?.(m[2]);
    }
  }
}
const attr = (attrs: string, name: string) => attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

/** "C7" → 2 */
const columnOf = (ref: string) => [...(ref.match(/^[A-Z]{1,3}/)?.[0] ?? "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;

export function readXlsx(file: Buffer, maxRows: number): string[][] {
  const part = unzip(file);
  // First sheet, whatever it is called.
  let sheetId: string | undefined;
  walk(part("xl/workbook.xml") ?? "", { open: (tag, a) => { if (tag === "sheet") sheetId ??= attr(a, "r:id"); } });
  let path = "xl/worksheets/sheet1.xml";
  walk(part("xl/_rels/workbook.xml.rels") ?? "", {
    open: (tag, a) => {
      if (tag === "Relationship" && sheetId && attr(a, "Id") === sheetId) {
        const target = attr(a, "Target") ?? "";
        path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
      }
    },
  });

  // Repeated texts are stored once, in their own file.
  const shared: string[] = [];
  let current = "", inText = false, phonetic = false;
  walk(part("xl/sharedStrings.xml") ?? "", {
    open: (tag) => { if (tag === "si") current = ""; else if (tag === "t") inText = true; else if (tag === "rPh") phonetic = true; },
    text: (s) => { if (inText && !phonetic) current += s; },
    close: (tag) => { if (tag === "si") shared.push(decode(current)); else if (tag === "t") inText = false; else if (tag === "rPh") phonetic = false; },
  });

  const rows: string[][] = [];
  let row: string[] = [], column = -1, type = "", value = "", reading = false;
  walk(part(path) ?? "", {
    open: (tag, a) => {
      if (tag === "row") { row = []; column = -1; }
      else if (tag === "c") {
        const ref = attr(a, "r");
        column = ref ? columnOf(ref) : column + 1;
        type = attr(a, "t") ?? "n";
        value = "";
      } else if (tag === "v" || tag === "t") reading = true;
    },
    text: (s) => { if (reading) value += s; },
    close: (tag) => {
      if (tag === "v" || tag === "t") reading = false;
      else if (tag === "c" && value && column >= 0 && column < MAX_COLUMNS) {
        const n = Number(value);
        const text = type === "s" ? shared[n] ?? "" : type === "n" && Number.isFinite(n) ? String(n) : type === "e" ? "" : decode(value);
        while (row.length < column) row.push("");
        row[column] = text;
      } else if (tag === "row" && rows.length < maxRows && row.some((x) => x.trim())) rows.push(row);
    },
  });
  return rows;
}
