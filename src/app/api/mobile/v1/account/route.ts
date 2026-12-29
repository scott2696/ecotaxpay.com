import { issueSession, setPassword, verifyPassword } from "@/lib/auth";
import { cancelSubscription } from "@/lib/billing";
import { updateProfile } from "@/lib/hostOps";
import { failed, hostView, withHost } from "@/lib/mobile";
import { getHost } from "@/lib/store";

const fresh = async (id: string, locale: string) => ({ host: hostView((await getHost(id))!, locale) });

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withHost(async ({ host, locale }) => {
    await updateProfile(host, (k) => body[k]);
    return fresh(host.id, locale);
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withHost(async ({ host, t, locale }) => {
    if (body.action === "password") {
      const password = String(body.password ?? "");
      if (!verifyPassword(String(body.current ?? ""), host.passwordHash)) return failed(t("err.currentPassword"));
      if (password.length < 8) return failed(t("err.password"));
      await setPassword(host, password); // every other phone and browser is logged out
      return { token: issueSession((await getHost(host.id))!).value };
    }
    if (body.action === "cancel") {
      // No further charges; access continues to the end of the period already paid.
      if (!(await cancelSubscription(host))) return failed(t("common.error"), 409);
      return fresh(host.id, locale);
    }
    return failed(t("q.invalid"));
  }, { closed: body.action === "password" });
}
