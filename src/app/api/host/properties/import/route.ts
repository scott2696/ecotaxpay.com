import { NextResponse } from "next/server";
import { CURATED } from "@/i18n/config";
import type { MessageKey } from "@/i18n/messages/en";
import { getI18n, loadMessages } from "@/i18n/server";
import { makeT } from "@/i18n/translate";
import { propertyLimit, subscribedHost } from "@/lib/auth";
import { columnLabel, IMPORT_COLUMNS, IMPORT_MAX_BYTES, IMPORT_MAX_ROWS, planImport, readRows, recogniseColumns, GUIDE, type ImportColumn, type ImportItem } from "@/lib/propertyImport";
import { addProperties, listProperties } from "@/lib/store";
import { findRegion } from "@/lib/taxRules";

/** The empty template, with headings in the host's language. */
export async function GET() {
  const { t, locale } = await getI18n();
  // Excel opens a CSV in columns only with the separator its language uses.
  const separator = ["es", "it", "fr", "de"].includes(locale) ? ";" : ",";
  const head = IMPORT_COLUMNS.map((c) => `"${columnLabel(c, t).replace(/"/g, '""')}"`).join(separator);
  return new Response(`\uFEFF${head}\r\n`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="eco-tax-pay-properties.csv"' },
  });
}

/** Read a spreadsheet of properties. Shows what would be added; with `add=1`, adds it. */
export async function POST(req: Request) {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const bad = (key: MessageKey, vars?: Record<string, string | number>) => NextResponse.json({ error: t(key, vars) }, { status: 400 });
  if (Number(req.headers.get("content-length")) > IMPORT_MAX_BYTES + 100_000) return bad("imp.err.size");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const text = String(form?.get("text") ?? "");
  if (!(file instanceof File) && !text.trim()) return bad("err.noFile");
  if ((file instanceof File ? file.size : text.length) > IMPORT_MAX_BYTES) return bad("imp.err.size");

  const found = findRegion(String(form?.get("regionId") ?? ""));
  if (!found) return bad("q.destination");
  const accommodationTypeId = String(form?.get("accommodationTypeId") ?? "");
  if (!found.region.accommodationTypes.some((a) => a.id === accommodationTypeId)) return bad("q.accType");
  const settings = { regionId: found.region.id, accommodationTypeId };

  let rows: string[][];
  try {
    rows = readRows(file instanceof File ? Buffer.from(await file.arrayBuffer()) : text);
  } catch {
    return bad("imp.err.file");
  }
  const translators = await Promise.all(Object.keys(CURATED).map(async (l) => makeT(l, (await loadMessages(l)).messages)));
  const { columns, ignored } = recogniseColumns(rows[0] ?? [], translators);
  if (columns.name === undefined) return bad("imp.err.columns", { name: columnLabel("name", t) });
  const list = rows.slice(1);
  if (!list.length) return bad("imp.err.empty");
  if (list.length > IMPORT_MAX_ROWS) return bad("imp.err.rows", { max: IMPORT_MAX_ROWS });

  const limit = propertyLimit(host);
  if (form?.get("add") === "1") {
    let items: ImportItem[] = [];
    // Decided again while saving, so a double click or another tab can't add anything twice.
    await addProperties(host.id, (mine, newId) => {
      items = planImport(list, columns, mine, limit, settings, host.id, newId);
      return items.flatMap((i) => i.property ?? []);
    });
    return NextResponse.json({ added: items.filter((i) => i.property).length });
  }

  let n = 0;
  const items = planImport(list, columns, await listProperties(host.id), limit, settings, host.id, () => `row${n++}`);
  return NextResponse.json({
    ignored,
    forGuests: GUIDE.filter((f) => items.some((i) => i.property?.guide[f])).map((f) => columnLabel(f as ImportColumn, t)),
    items: items.map((i) => ({
      name: i.name, roomOf: i.roomOf, status: i.status, licence: i.licence, address: i.address, calendars: i.calendars,
      problem: i.problem && t(i.problem, { name: i.roomOf ?? "" }),
      skipped: i.skipped.map((s) => `${columnLabel(s.column, t)}: ${t(s.reason)}`),
    })),
  });
}
