import { NextResponse } from "next/server";
import { getHostBy, updateHost } from "@/lib/store";
import { handleStripeEvent, verifyStripeSignature } from "@/lib/stripeHook";
import { connectWebhookSecret } from "@/lib/stripeConnect";

// One webhook for every host connected with "Connect with Stripe". Each event says which Stripe account
// it came from (event.account), which tells us the host.
export async function POST(req: Request) {
  const secret = connectWebhookSecret();
  const raw = await req.text();
  if (!secret || !verifyStripeSignature(raw, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "bad signature" }, { status: 400 });
  const event = JSON.parse(raw) as { type: string; account?: string; data: { object: never } };
  if (!event.account) return NextResponse.json({ ok: true });
  const host = await getHostBy((h) => h.stripeConnect?.accountId === event.account);
  if (!host?.stripeConnect) return NextResponse.json({ ok: true });
  if (event.type === "account.application.deauthorized") {
    await updateHost(host.id, { stripeConnect: undefined });
    return NextResponse.json({ ok: true });
  }
  const result = await handleStripeEvent(host, event);
  if (result !== "ignored") await updateHost(host.id, { stripeConnect: { ...host.stripeConnect, lastEventAt: new Date().toISOString(), lastResult: result } });
  return NextResponse.json({ ok: true, result });
}
