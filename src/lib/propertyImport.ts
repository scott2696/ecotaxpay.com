// Adding many properties at once from a spreadsheet: read the file, recognise its columns, and decide
// what each row becomes. Nothing here saves anything, so the preview and the import can't disagree.
import type { MessageKey } from "@/i18n/messages/en";
import { checkCalendarUrl } from "./calendar";
import { platformName } from "./platforms";
import { ownProperties } from "./rooms";
import { parseCsv } from "./statement";
import type { GuideTextField, Property } from "./store";
import { readXlsx } from "./xlsx";

export const IMPORT_MAX_ROWS = 1000;
export const IMPORT_MAX_BYTES = 4 * 1024 * 1024;

export const IMPORT_COLUMNS = ["name", "roomOf", "licence", "address", "mapsUrl", "checkInTime", "checkOutTime", "access", "wifiName", "wifiPassword", "houseRules", "contact", "airbnb", "booking", "vrbo"] as const;
export type ImportColumn = (typeof IMPORT_COLUMNS)[number];
const CALENDARS = ["airbnb", "booking", "vrbo"] as const;
/** Columns that go into the arrival guide, which guests see after paying. */
export const GUIDE: GuideTextField[] = ["address", "mapsUrl", "checkInTime", "checkOutTime", "access", "wifiName", "wifiPassword", "houseRules", "contact"];

type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;
/** The heading of a column in the template, in the host's language. */
export function columnLabel(c: ImportColumn, t: Translate): string {
  if (c === "name") return t("pf.name");
  if (c === "roomOf") return t("imp.col.roomOf");
  if (c === "licence") return t("imp.col.licence");
  if (c === "airbnb" || c === "booking" || c === "vrbo") return t("connect.linkFor", { platform: c === "vrbo" ? "Vrbo" : platformName(c) });
  return t(`gf.${c}` as MessageKey);
}

/** Lower case, no accents, brackets or punctuation: "Wi-Fi network (optional)" → "wifinetwork". */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ħ/g, "h").replace(/ż/g, "z").replace(/\([^()]*\)/g, "").replace(/[^\p{L}\p{N}]/gu, "");

// Headings people already use in their own lists (as `plain` writes them). Only clear ones: a plain
// "Phone" is often the owner's private number, and the arrival guide is shown to guests.
const ALSO: Partial<Record<ImportColumn, string[]>> = {
  name: ["property", "propertyname", "apartment", "apartmentname", "listing", "listingname", "unit", "unitname", "title", "alojamiento", "alloggio", "logement", "unterkunft"],
  roomOf: ["roomin", "roomof", "partof", "parentproperty"],
  licence: ["license", "licencenumber", "licensenumber", "licenceno", "licenseno", "mtalicence", "mtalicense", "mtalicencenumber", "mtalicensenumber", "mtalicenceno", "mtalicenseno", "mtanumber", "registrationnumber", "cin", "nru"],
  address: ["propertyaddress", "fulladdress", "location"],
  mapsUrl: ["googlemaps", "maps", "maplink", "mapslink"],
  checkInTime: ["checkin", "checkintime", "arrivaltime"],
  checkOutTime: ["checkout", "checkouttime", "departuretime"],
  access: ["access", "accesscode", "keyboxcode", "doorcode", "checkininstructions"],
  wifiName: ["wifi", "wifiname", "ssid", "network"],
  wifiPassword: ["wifipass", "wificode", "wifikey"],
  houseRules: ["rules"],
  contact: ["guestcontact", "hostcontact"],
};

/** Which column of the file is which. `translators` = every language, so any language's template works. */
export function recogniseColumns(header: string[], translators: Translate[]) {
  const known = new Map<string, ImportColumn>();
  for (const c of IMPORT_COLUMNS) for (const label of [...translators.map((t) => plain(columnLabel(c, t))), ...(ALSO[c] ?? [])]) if (!known.has(label)) known.set(label, c);
  const columns: Partial<Record<ImportColumn, number>> = {};
  const ignored: string[] = [];
  header.forEach((h, i) => {
    const key = plain(h);
    if (!key) return;
    const calendar = CALENDARS.find((p) => key.includes(p) && (/cal|ical|link|url/.test(key) || key === p || key === `${p}com`));
    const c = known.get(key) ?? calendar;
    if (c && columns[c] === undefined) columns[c] = i;
    else ignored.push(h.trim().slice(0, 60));
  });
  return { columns, ignored };
}

/** Excel and other programs save text files in different encodings. */
function decodeText(bytes: Buffer): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** File or pasted text → rows. Throws a message key ("imp.err.*") for files we can't read. */
export function readRows(input: Buffer | string): string[][] {
  if (typeof input !== "string") {
    if (input.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) {
      try {
        return readXlsx(input, IMPORT_MAX_ROWS + 2);
      } catch {
        throw new Error("imp.err.file");
      }
    }
    // Old Excel (.xls), PDF, pictures…
    if (input.subarray(0, 4096).includes(0) && !(input[0] === 0xff && input[1] === 0xfe)) throw new Error("imp.err.file");
  }
  const text = (typeof input === "string" ? input : decodeText(input)).replace(/^\uFEFF/, "").replace(/^\s*\n/, "");
  // The heading row shows what separates the columns; addresses further down are full of commas.
  const head = text.split(/\r?\n/, 1)[0];
  const count = (ch: string) => head.split(ch).length - 1;
  const separator = head.includes("\t") ? "\t" : count(";") > count(",") ? ";" : ",";
  return parseCsv(text, separator);
}

export type ImportSettings = Pick<Property, "regionId" | "accommodationTypeId">;
export type ImportItem = {
  name: string;
  roomOf?: string;
  status: "new" | "exists" | "full" | "error";
  /** Why the row can't be added. */
  problem?: MessageKey;
  /** Added, but this link was left out. */
  skipped: { column: ImportColumn; reason: MessageKey }[];
  licence?: string;
  address?: string;
  calendars: string[];
  property?: Property;
};

const sameName = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/** Excel keeps 15:00 as 0.625 (part of a day). */
const time = (v: string) => {
  if (/^0?\.\d+$/.test(v)) {
    const minutes = Math.round(Number(v) * 1440);
    return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  }
  return v.replace(/^(\d{1,2}:\d{2}):00$/, "$1");
};

/**
 * What each row becomes. `mine` = everything the host has now; `limit` = properties the plan covers.
 * Properties already in the account are left exactly as they are, so the same list can be used again.
 */
export function planImport(rows: string[][], columns: Partial<Record<ImportColumn, number>>, mine: Property[], limit: number | null, settings: ImportSettings, hostId: string, newId: () => string): ImportItem[] {
  const cell = (row: string[], c: ImportColumn, max = 4000) => (columns[c] === undefined ? "" : (row[columns[c]!] ?? "").trim().slice(0, max));
  const existing = new Map(mine.map((p) => [sameName(p.name), p]));
  const own = new Map(ownProperties(mine).map((p) => [sameName(p.name), p]));
  let left = limit === null ? Infinity : Math.max(0, limit - ownProperties(mine).length);
  const seen = new Map<string, ImportItem>();
  const now = new Date().toISOString();

  const items = rows.map((row): ImportItem & { row: string[] } => {
    const parent = cell(row, "roomOf", 120);
    return { row, name: cell(row, "name", 120), roomOf: /^(-+|no|none|n\/?a)$/i.test(parent) ? undefined : parent || undefined, status: "new", skipped: [], calendars: [], licence: cell(row, "licence", 80) || undefined, address: cell(row, "address", 200) || undefined };
  });

  // Properties first: a room can be listed above the property it is in.
  for (const item of [...items.filter((i) => !i.roomOf), ...items.filter((i) => i.roomOf)]) {
    const fail = (problem: MessageKey) => { item.status = "error"; item.problem = problem; };
    const key = sameName(item.name);
    if (!key) { fail("imp.err.noName"); continue; }
    if (seen.has(key)) { fail("imp.err.twice"); continue; }
    seen.set(key, item);
    if (existing.has(key)) { item.status = "exists"; continue; }

    let parent: Property | undefined;
    if (item.roomOf) {
      const parentKey = sameName(item.roomOf);
      const listed = seen.get(parentKey);
      parent = own.get(parentKey) ?? (listed?.roomOf ? undefined : listed?.property);
      if (!parent && listed?.status === "full") { item.status = "full"; continue; }
      if (!parent) { fail("imp.err.noParent"); continue; }
    } else if (left <= 0) { item.status = "full"; continue; }
    else left--;

    const guide: Property["guide"] = {};
    for (const f of GUIDE) {
      const v = cell(item.row, f as ImportColumn);
      if (!v) continue;
      if (f === "mapsUrl" && !/^https?:\/\//i.test(v)) item.skipped.push({ column: "mapsUrl", reason: "err.mapsUrl" });
      else guide[f] = f === "checkInTime" || f === "checkOutTime" ? time(v) : v;
    }
    const calendars: Record<string, string> = {};
    for (const p of CALENDARS) {
      const url = cell(item.row, p);
      if (!url) continue;
      const problem = checkCalendarUrl(p, url);
      if (problem) item.skipped.push({ column: p, reason: problem as MessageKey });
      else { calendars[p] = url; item.calendars.push(platformName(p)); }
    }
    item.property = {
      id: newId(), hostId, name: item.name, roomOf: parent?.id,
      ...(parent
        ? { regionId: parent.regionId, accommodationTypeId: parent.accommodationTypeId, customTax: parent.customTax, licenceNumber: parent.licenceNumber, extraLicences: parent.extraLicences }
        : { ...settings, licenceNumber: item.licence }),
      documents: "off", guide, calendars, createdAt: now, updatedAt: now,
    };
  }
  return items.map((i) => ({ name: i.name, roomOf: i.roomOf, status: i.status, problem: i.problem, skipped: i.skipped, licence: i.licence, address: i.address, calendars: i.calendars, property: i.property }));
}
