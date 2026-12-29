import { NextResponse } from "next/server";
import { getI18n } from "@/i18n/server";
import { clearLoginFailures, issueSession, loginBlocked, recordLoginFailure, verifyPassword } from "@/lib/auth";
import { getHostByEmail } from "@/lib/store";

// The phone app logs in with the same email and password as the website, with the same limit on guesses.
export async function POST(req: Request) {
  const { t } = await getI18n();
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  if (loginBlocked(email)) return NextResponse.json({ error: t("err.tooMany") }, { status: 429 });
  const host = await getHostByEmail(email);
  if (!host || !verifyPassword(String(body.password ?? ""), host.passwordHash)) {
    recordLoginFailure(email);
    return NextResponse.json({ error: t("err.wrongLogin") }, { status: 401 });
  }
  clearLoginFailures(email);
  return NextResponse.json({ token: issueSession(host).value }, { headers: { "Cache-Control": "no-store" } });
}
