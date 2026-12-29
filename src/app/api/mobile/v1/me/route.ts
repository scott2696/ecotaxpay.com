import { bearerSession, issueSession } from "@/lib/auth";
import { site } from "@/lib/config";
import { hostView, withHost } from "@/lib/mobile";
import { hasPaymentMethods } from "@/lib/payMethods";
import { inOrder, ownProperties, parentOf } from "@/lib/rooms";
import { SESSION_DAYS } from "@/lib/sessionRefresh";
import { listPayments, listProperties, updateHost } from "@/lib/store";

// Opened with the app: who is logged in, their plan and their properties. Also for closed accounts.
export async function GET() {
  return withHost(async ({ host, locale }) => {
    // Notifications and emails follow the language the host last used, as on the website.
    if (host.locale !== locale) await updateHost(host.id, { locale });
    const [properties, payments] = await Promise.all([listProperties(host.id), listPayments(host.id)]);
    const waiting = payments.filter((p) => p.status === "pending" && p.reportedPaidAt);
    // Stay logged in while the app is used: a new session once a day.
    const raw = await bearerSession();
    const renew = raw && Number(raw.split(".")[1]) < Date.now() + (SESSION_DAYS - 1) * 86_400_000;
    const chat = [process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID, process.env.NEXT_PUBLIC_TAWK_WIDGET_ID];
    return {
      host: hostView(host, locale),
      hasMethods: hasPaymentMethods(host),
      toConfirm: waiting.length,
      ownProperties: ownProperties(properties).length,
      properties: inOrder(properties).map((p) => ({ id: p.id, name: p.name, room: !!parentOf(p, properties), waiting: waiting.filter((w) => w.propertyId === p.id).length })),
      site: { url: site.baseUrl, support: site.supportEmail, chat: chat.every(Boolean) ? `https://tawk.to/chat/${chat.join("/")}` : undefined },
      token: renew ? issueSession(host).value : undefined,
    };
  }, { closed: true });
}
