import { NextResponse } from "next/server";
import type { MessageKey } from "@/i18n/messages/en";
import { getI18n } from "@/i18n/server";
import { cardNights, cardQuote, cardWorks } from "@/lib/arrivalCard";
import { linksActive } from "@/lib/auth";
import { LIMITS, QuoteError } from "@/lib/calc";
import { hasPaymentMethods } from "@/lib/payMethods";
import { createPayment, getHost, getProperty, listPayments } from "@/lib/store";

const HOUR = 3_600_000;
const recent = new Map<string, number[]>(); // ip → timestamps (simple flood protection)

// A guest scanned the apartment's QR card and entered their stay: make their payment page.
// The rate always comes from the apartment; the guest can only say when and how many.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t } = await getI18n();
  const fail = (key: MessageKey, status = 400) => NextResponse.json({ error: t(key) }, { status });

  const property = await getProperty(id);
  const host = property?.hostId ? await getHost(property.hostId) : null;
  if (!property || !host || !linksActive(host) || !hasPaymentMethods(host) || !cardWorks(property)) return fail("err.linkNotFound", 404);

  const body = await req.json().catch(() => ({}));
  if (body.platform === "airbnb") return fail("acard.airbnb", 403);
  if (body.platform !== "other") return fail("acard.where");

  const today = new Date().toISOString().slice(0, 10);
  const nights = cardNights(String(body.checkIn ?? ""), String(body.checkOut ?? ""), today);
  if (typeof nights === "string") return fail(nights);
  const adults = Number(body.adults);
  const childAges: number[] = (Array.isArray(body.childAges) ? body.childAges : []).map(Number);
  if (!Number.isInteger(adults) || adults < 1 || adults > LIMITS.maxAdults || childAges.length > LIMITS.maxChildren || childAges.some((a) => !Number.isInteger(a) || a < 0 || a > 17)) return fail("q.invalid");

  let quote;
  try {
    quote = cardQuote(property, { checkIn: String(body.checkIn), nights, adults, childAges });
  } catch (e) {
    return fail(e instanceof QuoteError ? (e.key as MessageKey) : "q.invalid");
  }
  if (!quote) return fail("err.destinationGone");
  if (quote.totalCents < 50) return NextResponse.json({ free: true });

  const now = Date.now();
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const hits = (recent.get(ip) ?? []).filter((x) => now - x < HOUR);
  const mine = (await listPayments(host.id)).filter((p) => p.propertyId === property.id);
  const unpaidToday = mine.filter((p) => p.fromCard && p.status === "pending" && now - Date.parse(p.createdAt) < 24 * HOUR).length;
  if (hits.length >= 10 || unpaidToday >= 20) return fail("err.tooMany", 429);
  // Already paid for exactly these dates: don't let the same stay pay twice.
  if (mine.some((p) => (p.status === "paid" || p.status === "paid_offline") && p.quote.checkIn === quote.checkIn && p.quote.checkOut === quote.checkOut)) return fail("acard.err.paid", 409);

  recent.set(ip, [...hits, now]);
  const rec = await createPayment({ hostId: host.id, guestName: "", guestEmail: "", propertyId: property.id, propertyName: property.name, quote, fromCard: true });
  return NextResponse.json({ path: `/p/${rec.id}` });
}
