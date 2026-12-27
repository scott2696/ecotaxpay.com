import { NextResponse } from "next/server";
import { requireHost } from "@/lib/auth";
import { site } from "@/lib/config";
import { authorizeUrl, connectAvailable } from "@/lib/stripeConnect";

// Host clicks "Connect with Stripe": send them to Stripe to log in and approve.
export async function GET() {
  const host = await requireHost();
  if (!connectAvailable()) return NextResponse.redirect(`${site.baseUrl}/host/payment-methods#auto-confirm`);
  return NextResponse.redirect(authorizeUrl(host.id, host.email));
}
