import { NextResponse } from "next/server";
import { getI18n } from "@/i18n/server";
import { subscribedHost } from "@/lib/auth";
import { syncNow } from "@/lib/bookings";
import { connectHostaway, forgetHostaway, hostawayListings, suggestListing } from "@/lib/hostaway";
import { listProperties, saveProperty, updateHost, type Property } from "@/lib/store";

const view = (properties: Property[], listings: { id: string; name: string }[]) => ({
  listings,
  // The saved choice, or a listing with exactly the same name.
  mapping: Object.fromEntries(properties.map((p) => [p.id, p.hostawayListingId ?? suggestListing(p.name, listings)])),
});

/** The host's Hostaway listings, to match with their properties. */
export async function GET() {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host?.hostaway) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const listings = await hostawayListings(host);
  if (!listings) return NextResponse.json({ error: t("hostaway.err.failed") }, { status: 502 });
  return NextResponse.json(view(await listProperties(host.id), listings));
}

/** Connect the account, or save which listing belongs to which property. */
export async function POST(req: Request) {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const properties = await listProperties(host.id);

  if (body.mapping && typeof body.mapping === "object") {
    if (!host.hostaway) return NextResponse.json({ error: t("hostaway.err.key") }, { status: 409 });
    const chosen = properties.map((p) => ({ p, listing: String(body.mapping[p.id] ?? "").trim() }));
    if (chosen.some((c) => c.listing && !/^\d{1,20}$/.test(c.listing))) return NextResponse.json({ error: t("q.invalid") }, { status: 400 });
    const used = chosen.map((c) => c.listing).filter(Boolean);
    if (new Set(used).size !== used.length) return NextResponse.json({ error: t("hostaway.err.twice") }, { status: 400 });
    for (const { p, listing } of chosen)
      if ((p.hostawayListingId ?? "") !== listing) await saveProperty({ ...p, hostawayListingId: listing || undefined });
    const stays = (await syncNow(host)).filter((s) => s.source === "hostaway" && s.uid.startsWith("api-"));
    return NextResponse.json({ upcoming: stays.length });
  }

  const accountId = String(body.accountId ?? "").trim();
  const key = String(body.key ?? "").trim();
  if (!/^\d{1,12}$/.test(accountId) || !/^[\w-]{16,256}$/.test(key)) return NextResponse.json({ error: t("hostaway.err.key") }, { status: 400 });
  const result = await connectHostaway(host, accountId, key);
  if (!result.ok) return NextResponse.json({ error: t(result.error === "key" ? "hostaway.err.key" : "hostaway.err.failed") }, { status: 400 });
  return NextResponse.json(view(properties, result.listings));
}

/** Disconnect: the key is deleted here and Hostaway's bookings leave the list. Payment links stay. */
export async function DELETE() {
  const host = await subscribedHost();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  await updateHost(host.id, { hostaway: undefined });
  for (const p of await listProperties(host.id)) if (p.hostawayListingId) await saveProperty({ ...p, hostawayListingId: undefined });
  forgetHostaway(host.id);
  await syncNow(host).catch(() => undefined);
  return NextResponse.json({ ok: true });
}
