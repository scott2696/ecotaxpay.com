// Notifications on the host's phone, sent through Expo's push service (which passes them to Apple and
// Google). They never include a guest's name or contact details: only the amount and the property.
import { getI18n } from "@/i18n/server";
import { money, type T } from "@/i18n/translate";
import { linksActive } from "./auth";
import { capFirst, quoteTitle } from "./quick";
import { getHost, getHostBy, listHosts, listPayments, updateHost, type Device, type Host, type PaymentRecord, type PushKind } from "./store";

const PUSH_URL = "https://exp.host/--/api/v2/push/send";
export const PUSH_KINDS: PushKind[] = ["reported", "paid", "outstanding", "account"];
const MAX_DEVICES = 10;
export const isPushToken = (v: unknown): v is string => typeof v === "string" && /^Expo(nent)?PushToken\[[\w-]{10,64}\]$/.test(v);

/** Remember this phone for the host who is logged in on it (and for nobody else). */
export async function addDevice(host: Host, token: string, platform: Device["platform"]) {
  const before = await getHostBy((h) => h.id !== host.id && !!h.devices?.some((d) => d.token === token));
  if (before) await removeDevice(before, token);
  const others = (host.devices ?? []).filter((d) => d.token !== token);
  await updateHost(host.id, { devices: [...others, { token, platform, addedAt: new Date().toISOString() }].slice(-MAX_DEVICES) });
}

export async function removeDevice(host: Host, token: string) {
  if (host.devices?.some((d) => d.token === token)) await updateHost(host.id, { devices: host.devices.filter((d) => d.token !== token) });
}

/** Never throws and never holds anything up: a missed notification must not break a payment. */
async function push(host: Host | null, kind: PushKind, write: (t: T) => { title: string; body: string }, path: string) {
  try {
    if (!host?.devices?.length || host.pushOff?.includes(kind)) return;
    const { t } = await getI18n(host.locale ?? "en");
    const devices = host.devices;
    const res = await fetch(PUSH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(devices.map((d) => ({ to: d.token, ...write(t), sound: "default", priority: "high", channelId: "default", data: { path } }))),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Expo push ${res.status}`);
    const { data } = (await res.json()) as { data?: { status: string; details?: { error?: string } }[] };
    // The app was uninstalled or notifications were turned off on that phone: forget it.
    const gone = devices.filter((_, i) => data?.[i]?.details?.error === "DeviceNotRegistered").map((d) => d.token);
    const latest = gone.length ? await getHost(host.id) : null;
    if (latest) await updateHost(host.id, { devices: latest.devices?.filter((d) => !gone.includes(d.token)) });
  } catch (err) {
    console.error(`[push] ${kind} for host ${host?.id} failed`, (err as Error).message);
  }
}

const about = (p: PaymentRecord, t: T) => ({ amount: money(p.quote.totalCents, p.quote.currency, t.locale), place: p.propertyName || capFirst(quoteTitle(p.quote, t)) });
const hostOf = (p: PaymentRecord) => (p.hostId ? getHost(p.hostId) : Promise.resolve(null));

/** The guest says they paid (or paid a different amount by card): the host checks and confirms. */
export async function pushReported(p: PaymentRecord) {
  await push(await hostOf(p), "reported", (t) => ({ title: t("push.reported.title"), body: t("push.reported.body", about(p, t)) }), `/payment/${p.id}`);
}

/** Confirmed by the host's own Stripe account, without the host doing anything. */
export async function pushPaid(p: PaymentRecord) {
  await push(await hostOf(p), "paid", (t) => ({ title: t("push.paid.title"), body: t("push.paid.body", about(p, t)) }), `/payment/${p.id}`);
}

export async function pushAccount(host: Host, what: "trial" | "failed" | "ended") {
  await push(host, "account", (t) => ({ title: t(`push.${what}.title`), body: t(`push.${what}.body`) }), "/account/subscription");
}

const DAY = 86_400_000;
/** Unpaid links whose guests arrive within three days (and haven't said they paid). */
export function arrivingUnpaid(payments: PaymentRecord[], today: string): PaymentRecord[] {
  const until = new Date(Date.parse(`${today}T00:00:00Z`) + 3 * DAY).toISOString().slice(0, 10);
  return payments.filter((p) => p.status === "pending" && !p.reportedPaidAt && !p.removedAt && !!p.quote.checkIn && p.quote.checkIn >= today && p.quote.checkIn <= until);
}

/** Once a day, from 9 in the morning in Malta: one notification per host about guests arriving soon who haven't paid. */
export async function pushOutstanding(now = new Date()): Promise<number> {
  const malta = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Malta", dateStyle: "short", timeStyle: "short" }).format(now); // "2026-12-29 09:05"
  const today = malta.slice(0, 10);
  const hour = Number(malta.slice(11, 13));
  if (hour < 9 || hour >= 20) return 0;
  let sent = 0;
  for (const host of await listHosts()) {
    if (!host.devices?.length || host.outstandingPushOn === today || host.pushOff?.includes("outstanding") || !linksActive(host)) continue;
    const count = arrivingUnpaid(await listPayments(host.id), today).length;
    if (!count) continue;
    await updateHost(host.id, { outstandingPushOn: today });
    await push(host, "outstanding", (t) => ({ title: t.plural("push.outstanding.title", count), body: t("push.outstanding.body") }), "/payments?status=waiting");
    sent++;
  }
  return sent;
}
