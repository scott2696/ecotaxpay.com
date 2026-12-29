import { rememberStays, removedStays } from "@/lib/bookings";
import { upcomingStays } from "@/lib/calendar";
import { calendarErrorText } from "@/lib/format";
import { hideBooking, nameBooking, restoreBooking, syncBookings } from "@/lib/hostOps";
import { failed, stayView, withHost } from "@/lib/mobile";
import { withRooms } from "@/lib/rooms";
import { listPayments, listProperties } from "@/lib/store";

// Upcoming guests from the connected calendars, each with its payment link if there is one.
export async function GET(req: Request) {
  return withHost(async ({ host, t }) => {
    const [payments, all] = await Promise.all([listPayments(host.id), listProperties(host.id)]);
    const selected = all.find((p) => p.id === new URL(req.url).searchParams.get("property"));
    const properties = selected ? withRooms(selected.id, all) : all;
    const ids = new Set(properties.map((p) => p.id));
    const connected = properties.some((p) => Object.values(p.calendars ?? {}).some(Boolean));
    const live = connected ? await upcomingStays(all) : { stays: [], errors: [] };
    const names = host.bookingNames ?? {};
    const stays = connected ? (await rememberStays(host, all, live)).filter((s) => ids.has(s.propertyId)) : [];
    return {
      connected,
      stays: stays.map((s) => stayView(s, names, payments.find((p) => p.propertyId === s.propertyId && p.quote.checkIn === s.checkIn && p.status !== "refunded"))),
      removed: removedStays(host, properties).map((s) => stayView(s, names)),
      errors: live.errors.filter((e) => properties.some((p) => p.name === e.propertyName)).map((e) => ({ source: e.source, propertyName: e.propertyName, text: calendarErrorText(e.error, t) })),
    };
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const key = String(body.key ?? "").slice(0, 600);
  return withHost(async ({ host, t }) => {
    switch (body.action) {
      case "hide":
        await hideBooking(host, key);
        return { ok: true };
      case "restore":
        await restoreBooking(host, key);
        return { ok: true };
      case "name":
        await nameBooking(host, key, { propertyId: String(body.propertyId ?? ""), checkIn: String(body.checkIn ?? "") }, body.name);
        return { ok: true };
      case "sync":
        await syncBookings(host);
        return { ok: true };
      default:
        return failed(t("q.invalid"));
    }
  });
}
