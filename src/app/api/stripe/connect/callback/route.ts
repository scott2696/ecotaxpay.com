import { NextResponse } from "next/server";
import { requireHost } from "@/lib/auth";
import { site, stripe } from "@/lib/config";
import { getHostBy, updateHost } from "@/lib/store";
import { connectAvailable, readState } from "@/lib/stripeConnect";

const back = (q: string) => NextResponse.redirect(`${site.baseUrl}/host/payment-methods?${q}#auto-confirm`);

// Stripe sends the host back here after they approve (or cancel).
export async function GET(req: Request) {
  const host = await requireHost();
  const url = new URL(req.url);
  if (url.searchParams.get("error")) return back("stripeConnect=cancelled");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state") ?? "";
  if (!connectAvailable() || !code || readState(state) !== host.id) return back("stripeConnect=error");
  try {
    const s = stripe()!;
    const token = await s.oauth.token({ grant_type: "authorization_code", code });
    const accountId = token.stripe_user_id;
    if (!accountId) return back("stripeConnect=error");
    // One Stripe account belongs to one host.
    const other = await getHostBy((h) => h.stripeConnect?.accountId === accountId && h.id !== host.id);
    if (other) return back("stripeConnect=taken");
    const acct = await s.accounts.retrieve(accountId).catch(() => null);
    const name = acct?.settings?.dashboard?.display_name || acct?.business_profile?.name || acct?.email || undefined;
    await updateHost(host.id, { stripeConnect: { accountId, name: name ?? undefined, connectedAt: new Date().toISOString() } });
    return back("stripeConnect=ok");
  } catch (e) {
    console.error("stripe connect", (e as Error).message);
    return back("stripeConnect=error");
  }
}
