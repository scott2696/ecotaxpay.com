import { subscribedHost } from "@/lib/auth";
import { maltaRows, quarterRange } from "@/lib/maltaExport";
import { listPayments, listProperties } from "@/lib/store";

// Malta eco contribution export for one quarter (?quarter=2026-Q3), by check-in date: the details the
// Eco Contribution Portal asks for per stay, ready to enter or upload there.
export async function GET(req: Request) {
  const host = await subscribedHost();
  if (!host) return new Response("Please log in", { status: 401 });
  const quarter = new URL(req.url).searchParams.get("quarter") ?? "";
  const range = quarterRange(quarter);
  if (!range) return new Response("Choose a quarter, e.g. ?quarter=2026-Q3", { status: 400 });

  const rows = maltaRows(await listPayments(host.id), await listProperties(host.id), range.from, range.to);
  const header = ["mta_licence_number", "property", "check_in", "check_out", "nights", "adults_18_plus", "under_18", "chargeable_person_nights", "eco_contribution_eur", "collected", "receipt_number", "booking_ref", "guest_name"];
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; // quote + neutralise formula injection
  };
  const lines = rows.map((r) =>
    [r.licence, r.property, r.checkIn, r.checkOut, r.nights, r.adults, r.under18, r.chargeableNights, (r.eco / 100).toFixed(2), r.collected ? "yes" : "no", r.receipt, r.bookingRef, r.guest].map(cell).join(","),
  );
  return new Response([header.join(","), ...lines].join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="malta-eco-contribution-${quarter}.csv"`,
    },
  });
}
