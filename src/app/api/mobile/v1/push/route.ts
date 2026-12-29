import { failed, withHost } from "@/lib/mobile";
import { addDevice, isPushToken, PUSH_KINDS, removeDevice } from "@/lib/push";
import { updateHost } from "@/lib/store";

// This phone wants notifications ({ token, platform }) or no longer does, e.g. after logging out ({ remove }),
// or the host changed which ones they get ({ off }).
export async function PUT(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withHost(async ({ host, t }) => {
    if (body.token !== undefined) {
      if (!isPushToken(body.token) || (body.platform !== "ios" && body.platform !== "android")) return failed(t("q.invalid"));
      await addDevice(host, body.token, body.platform);
    }
    if (typeof body.remove === "string") await removeDevice(host, body.remove);
    if (Array.isArray(body.off)) await updateHost(host.id, { pushOff: PUSH_KINDS.filter((k) => body.off.includes(k)) });
    return { ok: true };
  }, { closed: true });
}
