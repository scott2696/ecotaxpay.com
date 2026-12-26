// Run: npm test. Importing properties from a spreadsheet: file formats, columns, and what each row becomes.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { deflateRawSync } from "node:zlib";

process.chdir(mkdtempSync(path.join(tmpdir(), "etp-import-")));

/** A small .xlsx, written the way Excel does (the reader ignores checksums). */
function xlsx(files: Record<string, string>): Buffer {
  const local: Buffer[] = [], central: Buffer[] = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = Buffer.from(name), data = deflateRawSync(Buffer.from(text));
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(data.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    local.push(h, n, data); central.push(c, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...local, dir, end]);
}

async function main() {
  const { columnLabel, IMPORT_COLUMNS, planImport, readRows, recogniseColumns } = await import("../src/lib/propertyImport");
  const { loadMessages } = await import("../src/i18n/server").catch(() => ({ loadMessages: null }));
  const { makeT } = await import("../src/i18n/translate");
  const langs = await Promise.all((["en", "es", "it", "fr", "de", "mt"] as const).map(async (l) => makeT(l, loadMessages ? (await loadMessages(l)).messages : (await import(`../src/i18n/messages/${l}.ts`))[l])));

  // The template of every language is recognised completely.
  for (const t of langs) assert.deepEqual(Object.keys(recogniseColumns(IMPORT_COLUMNS.map((c) => columnLabel(c, t)), langs).columns).sort(), [...IMPORT_COLUMNS].sort(), t.locale);
  // A manager's own headings. An owner's phone number is not picked up for the guests' guide.
  const mineHead = recogniseColumns(["Property Name", "MTA Licence No.", "Owner", "Phone", "Airbnb iCal", "Room", ""], langs);
  assert.deepEqual(mineHead, { columns: { name: 0, licence: 1, airbnb: 4 }, ignored: ["Owner", "Phone", "Room"] });

  // Text files: separators, commas inside addresses, line breaks in quotes, old Windows encoding.
  assert.deepEqual(readRows("Name;Address\r\nFlat 1;2, Main St, Sliema\r\n"), [["Name", "Address"], ["Flat 1", "2, Main St, Sliema"]]);
  assert.deepEqual(readRows("Name\tAddress\nFlat 1\t\"Line 1\nLine 2\"\n"), [["Name", "Address"], ["Flat 1", "Line 1\nLine 2"]]);
  assert.deepEqual(readRows(Buffer.from("Name\nCaf\xe9", "latin1")), [["Name"], ["Café"]]);
  assert.deepEqual(readRows(Buffer.from("\uFEFFName\nĦamrun", "utf16le")), [["Name"], ["Ħamrun"]]);
  assert.throws(() => readRows(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0])), /imp\.err\.file/);
  assert.throws(() => readRows(Buffer.from("PK\x03\x04 broken")), /imp\.err\.file/);

  // Excel: shared texts (also split in parts), skipped cells, numbers, a first sheet that isn't sheet1.xml.
  const book = xlsx({
    "xl/workbook.xml": '<workbook><sheets><sheet name="List" sheetId="4" r:id="rId7"/><sheet name="Old" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId7" Target="worksheets/sheet2.xml"/></Relationships>',
    "xl/sharedStrings.xml": "<sst><si><t>Name</t></si><si><r><t>Tom &amp; </t></r><r><t xml:space=\"preserve\">Jo&#39;s</t></r></si></sst>",
    "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>wrong</t></is></c></row></sheetData></worksheet>',
    "xl/worksheets/sheet2.xml": '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>Check-in</t></is></c></row><row r="2"/><row r="3"><c r="A3" t="s"><v>1</v></c><c r="B3" s="1"/><c r="C3"><v>0.625</v></c></row></sheetData></worksheet>',
  });
  assert.deepEqual(readRows(book), [["Name", "", "Check-in"], ["Tom & Jo's", "", "0.625"]]);

  // What each row becomes.
  const { addProperties, createHost, listProperties, saveProperty } = await import("../src/lib/store");
  const hostId = "h1";
  void createHost;
  const settings = { regionId: "mt-all", accommodationTypeId: "apartment" };
  await saveProperty({ hostId, name: "Old Flat", ...settings, documents: "off", guide: { contact: "keep" } });
  const { columns } = recogniseColumns(["Name", "Room in", "Licence number", "Check-in", "Airbnb iCal", "Google Maps link"], langs);
  const rows = [
    ["Room 1", "Harbour Hotel", "ignored"], // listed above its hotel
    ["Harbour Hotel", "", "H/1", "0.625", "https://www.airbnb.com/calendar/ical/1.ics?s=1", "maps"],
    ["old  FLAT", "", "NEW"],
    ["Flat 2", "-", "", "15:00:00", "https://example.com/x.ics"],
    ["Flat 2"],
    ["", "", "H/9"],
    ["Room X", "Nowhere"],
    ["Room Y", "Room 1"],
    ["Flat 3"],
    ["Room Z", "Flat 3"],
  ];
  let items: ReturnType<typeof planImport> = [];
  const run = () => addProperties(hostId, (mine, newId) => (items = planImport(rows, columns, mine, 3, settings, hostId, newId)).flatMap((i) => i.property ?? []));
  await run();
  assert.deepEqual(items.map((i) => i.status), ["new", "new", "exists", "new", "error", "error", "error", "error", "full", "full"]);
  assert.deepEqual(items.map((i) => i.problem).filter(Boolean), ["imp.err.twice", "imp.err.noName", "imp.err.noParent", "imp.err.noParent"]);
  let all = await listProperties(hostId);
  assert.equal(all.length, 4);
  const get = (n: string) => all.find((p) => p.name === n)!;
  assert.equal(get("Room 1").roomOf, get("Harbour Hotel").id);
  assert.equal(get("Room 1").licenceNumber, "H/1");
  assert.equal(get("Harbour Hotel").guide.checkInTime, "15:00");
  assert.equal(get("Harbour Hotel").guide.mapsUrl, undefined);
  assert.equal(get("Flat 2").guide.checkInTime, "15:00");
  assert.deepEqual(get("Flat 2").calendars, {}); // not an Airbnb link: left out
  assert.deepEqual(items.map((i) => i.skipped.map((s) => s.column)).flat(), ["mapsUrl", "airbnb"]);
  assert.equal(get("Old Flat").licenceNumber, undefined); // what's already there never changes
  // The same list again adds nothing.
  await run();
  all = await listProperties(hostId);
  assert.equal(all.length, 4);

  console.log("✓ property import tests passed");
}
main().catch((e) => { console.error(e); process.exit(1); });
