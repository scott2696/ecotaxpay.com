import { NextResponse } from "next/server";
import { getI18n } from "@/i18n/server";
import { subscribedHost } from "@/lib/auth";
import { linkCancelled, listPayments } from "@/lib/store";
import { matchStatement, parseCsv } from "@/lib/statement";

// Host uploads a bank statement (CSV). We only read it to find matching payments: it is never saved.
export async function POST(req: Request) {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: t("err.noFile") }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: t("err.fileSize") }, { status: 400 });
  if (!/\.(csv|txt|tsv)$/i.test(file.name) && !/csv|text\/plain|tab-separated/.test(file.type))
    return NextResponse.json({ error: t("statement.csvOnly") }, { status: 400 });
  const rows = parseCsv(await file.text());
  const waiting = (await listPayments(host.id)).filter((p) => p.status === "pending" && !p.guestsToConfirm && !p.removedAt && !linkCancelled(p));
  const matches = matchStatement(rows, waiting);
  return NextResponse.json({ lines: rows.length, waiting: waiting.length, matches });
}
