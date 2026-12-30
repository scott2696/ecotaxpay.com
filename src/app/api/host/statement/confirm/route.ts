import { NextResponse } from "next/server";
import { subscribedHost } from "@/lib/auth";
import { notifyPaid } from "@/lib/notify";
import { getPayment, markPaid } from "@/lib/store";

// Confirm the payments the host ticked after matching their bank statement: receipts go out.
export async function POST(req: Request) {
  const host = await subscribedHost();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const ids: string[] = Array.isArray(body.ids) ? body.ids.filter((x: unknown) => typeof x === "string").slice(0, 200) : [];
  let confirmed = 0;
  for (const id of ids) {
    const p = await getPayment(id);
    if (!p || p.hostId !== host.id || p.status !== "pending" || p.guestsToConfirm) continue;
    const res = await markPaid(id, { status: "paid_offline", paidVia: p.paidVia ?? "bank" });
    if (res?.justPaid) {
      confirmed++;
      if (res.record.guestEmail || res.record.guestPhone) await notifyPaid(res.record);
    }
  }
  return NextResponse.json({ confirmed });
}
