// "Connect with Stripe": one click links a host's own Stripe account (Stripe Connect OAuth, Standard
// accounts). Stripe then sends their guests' Payment Link payments to our single Connect webhook, so
// the host never copies a webhook or a signing secret. Guests still pay the host's Stripe directly:
// Eco Tax Pay never receives, holds or moves the money and takes no application fee.
import { createHmac, timingSafeEqual } from "node:crypto";
import { appSecret } from "./auth";
import { site, stripe } from "./config";

// The live Connect client ID is public (it appears in every "Connect with Stripe" link); env can override it.
export const connectClientId = () => process.env.STRIPE_CONNECT_CLIENT_ID?.trim() || "ca_ViGF00KyGiCEZnSj0oLh3V5d2RwRGgd9";
export const connectWebhookSecret = () => process.env.STRIPE_CONNECT_WEBHOOK_SECRET?.trim() || "";
/** Shown only once the platform is set up in Stripe (client ID + Connect webhook secret on the server). */
export const connectAvailable = () => !!(connectClientId() && connectWebhookSecret() && stripe());

export const redirectUri = () => `${site.baseUrl}/api/stripe/connect/callback`;

/** Signed, short-lived state so the callback is tied to the host who started it. */
export function makeState(hostId: string, now = Date.now()): string {
  const body = `${hostId}.${now}`;
  const mac = createHmac("sha256", `stripe-connect:${appSecret()}`).update(body).digest("base64url");
  return Buffer.from(`${body}.${mac}`).toString("base64url");
}

export function readState(state: string, now = Date.now()): string | null {
  try {
    const [hostId, ts, mac] = Buffer.from(state, "base64url").toString("utf8").split(".");
    const expected = createHmac("sha256", `stripe-connect:${appSecret()}`).update(`${hostId}.${ts}`).digest();
    const got = Buffer.from(mac, "base64url");
    if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null;
    if (now - Number(ts) > 30 * 60_000) return null; // 30 minutes
    return hostId;
  } catch {
    return null;
  }
}

export function authorizeUrl(hostId: string, email: string): string {
  const q = new URLSearchParams({
    response_type: "code",
    client_id: connectClientId(),
    scope: "read_write",
    redirect_uri: redirectUri(),
    state: makeState(hostId),
    "stripe_user[email]": email,
    stripe_landing: "login",
  });
  return `https://connect.stripe.com/oauth/authorize?${q}`;
}
