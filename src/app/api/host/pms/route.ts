import { NextResponse } from "next/server";
import { isCurated } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { subscribedHost } from "@/lib/auth";
import { AUTO_DAYS } from "@/lib/autoMessages";
import { syncNow } from "@/lib/bookings";
import { connectPms, forgetPms, isApiStay, pmsListings, suggestListing, systemById } from "@/lib/pms";
import { hasPaymentMethods } from "@/lib/payMethods";
import { ownTextProblem } from "@/lib/sendMessage";
import { platformName } from "@/lib/platforms";
import { listProperties, saveProperty, updateHost, type Property } from "@/lib/store";

const view = (properties: Property[], listings: { id: string; name: string }[]) => ({
  listings,
  // The saved choice, or a listing with exactly the same name.
  mapping: Object.fromEntries(properties.map((p) => [p.id, p.pmsListingId ?? suggestListing(p.name, listings)])),
});

/** The listings in the host's connected system, to match with their properties. */
export async function GET() {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host?.pms) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const listings = await pmsListings(host);
  if (!listings) return NextResponse.json({ error: t("pms.err.failed", { name: platformName(host.pms.id) }) }, { status: 502 });
  return NextResponse.json(view(await listProperties(host.id), listings));
}

/** Connect a property management system, or save which listing belongs to which property. */
export async function POST(req: Request) {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const properties = await listProperties(host.id);

  if (body.mapping && typeof body.mapping === "object") {
    if (!host.pms) return NextResponse.json({ error: t("q.invalid") }, { status: 409 });
    const chosen = properties.map((p) => ({ p, listing: String(body.mapping[p.id] ?? "").trim() }));
    if (chosen.some((c) => c.listing && !/^[\w-]{1,64}$/.test(c.listing))) return NextResponse.json({ error: t("q.invalid") }, { status: 400 });
    const used = chosen.map((c) => c.listing).filter(Boolean);
    if (new Set(used).size !== used.length) return NextResponse.json({ error: t("pms.err.twice") }, { status: 400 });
    for (const { p, listing } of chosen)
      if ((p.pmsListingId ?? "") !== listing) await saveProperty({ ...p, pmsListingId: listing || undefined });
    const stays = (await syncNow(host)).filter(isApiStay);
    return NextResponse.json({ upcoming: stays.length });
  }

  const system = systemById(body.system);
  if (!system) return NextResponse.json({ error: t("q.invalid") }, { status: 400 });
  const name = platformName(system.id);
  const credentials = { account: String(body.account ?? "").trim(), key: String(body.key ?? "").trim() };
  if (!system.valid(credentials)) return NextResponse.json({ error: t("pms.err.key", { name }) }, { status: 400 });
  // Moving from another system: its listing choices mean nothing in the new one.
  const moved = host.pms && host.pms.id !== system.id;
  const result = await connectPms(host, system, credentials);
  if (!result.ok) return NextResponse.json({ error: t(result.error === "key" ? "pms.err.key" : "pms.err.failed", { name }) }, { status: 400 });
  if (moved) await updateHost(host.id, { autoMessages: undefined, autoSent: undefined });
  if (moved) for (const p of properties) if (p.pmsListingId) await saveProperty({ ...p, pmsListingId: undefined });
  return NextResponse.json(view(moved ? properties.map((p) => ({ ...p, pmsListingId: undefined })) : properties, result.listings));
}

/** Automatic messages to guests: on (how many days before, which language) or off. */
export async function PATCH(req: Request) {
  const host = await subscribedHost();
  const { t } = await getI18n();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  if (!host.pms) return NextResponse.json({ error: t("q.invalid") }, { status: 409 });
  const body = await req.json().catch(() => ({}));
  if (body.on !== true) {
    await updateHost(host.id, { autoMessages: undefined });
    return NextResponse.json({ ok: true });
  }
  if (!hasPaymentMethods(host)) return NextResponse.json({ error: t("err.methodsFirst") }, { status: 409 });
  const days = Number(body.days), lang = String(body.lang ?? "");
  if (!AUTO_DAYS.includes(days) || !isCurated(lang)) return NextResponse.json({ error: t("q.invalid") }, { status: 400 });
  const own = body.own === true;
  const text = String(body.text ?? "").replace(/\r\n/g, "\n").trim();
  const problem = own ? ownTextProblem(text) : null;
  if (problem) return NextResponse.json({ error: t(problem) }, { status: 400 });
  await updateHost(host.id, { autoMessages: { days, lang, airbnb: body.airbnb === true || undefined, own: own || undefined }, ...(own ? { autoText: text } : {}) });
  return NextResponse.json({ ok: true });
}

/** Disconnect: the key is deleted here and its bookings leave the list. Payment links stay. */
export async function DELETE() {
  const host = await subscribedHost();
  if (!host) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  await updateHost(host.id, { pms: undefined, autoMessages: undefined, autoSent: undefined });
  for (const p of await listProperties(host.id)) if (p.pmsListingId) await saveProperty({ ...p, pmsListingId: undefined });
  forgetPms(host.id);
  await syncNow(host).catch(() => undefined);
  return NextResponse.json({ ok: true });
}
