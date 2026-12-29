import { confirmPayment, ownPayment, refundOwn, removeOwn, resendToGuest } from "@/lib/hostOps";
import { failed, paymentDetail, withHost } from "@/lib/mobile";
import { getProperty } from "@/lib/store";

type P = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: P) {
  const { id } = await params;
  return withHost(async ({ host, t, locale }) => {
    const p = await ownPayment(host, id);
    if (!p || p.removedAt) return failed(t("err.notFound"), 404);
    return paymentDetail(p, p.propertyId ? await getProperty(p.propertyId) : null, locale);
  });
}

// What the buttons on a payment do. Each one checks the payment is this host's own.
export async function POST(req: Request, { params }: P) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  return withHost(async ({ host, t }) => {
    const p = await ownPayment(host, id);
    if (!p || p.removedAt) return failed(t("err.notFound"), 404);
    switch (body.action) {
      case "confirm":
        await confirmPayment(host, id);
        return { ok: true };
      case "resend": {
        const res = await resendToGuest(host, id, body.email);
        if (!res) return failed(t("err.notFound"), 404);
        return res.ok ? { ok: true, email: res.ok } : failed(t(`resend.error.${res.error!}`));
      }
      case "refund":
        return (await refundOwn(host, id, body.reason)) ? { ok: true } : failed(t("q.invalid"), 409);
      case "remove":
        return { ok: await removeOwn(host, id) };
      default:
        return failed(t("q.invalid"));
    }
  });
}
