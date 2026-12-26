import { subscribedHost } from "@/lib/auth";
import { maltaRows, periodRange } from "@/lib/maltaExport";
import { listPayments, listProperties } from "@/lib/store";

// Malta eco contribution export for one return (?period=2027-01, or 2026-Q4 while returns were quarterly), by check-in date: the details the
// Eco Contribution Portal asks for per stay, ready to enter or upload there.
export async function GET(req: Request) {
  const host = await subscribedHost();
  if (!host) return new Response("Please log in", { status: 401 });
  const params = new URL(req.url).searchParams;
  const period = params.get("period") ?? params.get("quarter") ?? "";
  const range = periodRange(period);
  if (!range) return new Response("Choose a period, e.g. ?period=2027-01", { status: 400 });

  const rows = maltaRows(await listPayments(host.id), await listProperties(host.id), range.from, range.to);
  const header = ["mta_licence_number", "property", "check_in", "check_out", "nights", "adults_18_plus", "under_18", "chargeable_person_nights", "total_person_nights", "under_18_person_nights", "person_nights_over_10", "eco_contribution_eur", "collected", "receipt_number", "booking_ref", "guest_name"];
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; // quote + neutralise formula injection
  };
  const lines = rows.map((r) =>
    [r.licence, r.property, r.checkIn, r.checkOut, r.nights, r.adults, r.under18, r.chargeableNights, r.personNights, r.under18Nights, r.nightsOver10, (r.eco / 100).toFixed(2), r.collected ? "yes" : "no", r.receipt, r.bookingRef, r.guest].map(cell).join(","),
  );
  return new Response([header.join(","), ...lines].join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="malta-eco-contribution-${period}.csv"`,
    },
  });
}
