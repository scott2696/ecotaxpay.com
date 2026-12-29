import { storePaymentMethods } from "@/lib/methodsForm";
import { failed, withHost } from "@/lib/mobile";
import { activeMethods } from "@/lib/payMethods";

export async function GET() {
  return withHost(async ({ host }) => {
    const link = host.stripeConnect ?? (host.stripeHook?.secret ? host.stripeHook : undefined);
    return {
      methods: host.paymentMethods ?? {},
      active: activeMethods(host.paymentMethods),
      // Setting up automatic confirmation needs the host's own Stripe login, so that stays on the website.
      stripe: link ? { name: host.stripeConnect?.name, lastEventAt: link.lastEventAt, lastResult: link.lastResult } : null,
    };
  });
}

export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  return withHost(async ({ host, t }) => {
    const fields = body?.fields;
    if (!fields || typeof fields !== "object") return failed(t("q.invalid"));
    const res = await storePaymentMethods(host, (k) => (Object.hasOwn(fields, k) ? fields[k] : undefined));
    return res.ok ? res : Response.json({ error: t("methods.invalid"), bad: res.bad }, { status: 400 });
  });
}
