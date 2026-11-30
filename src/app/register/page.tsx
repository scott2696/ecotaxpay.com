import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";
import { getI18n } from "@/i18n/server";
import { currentHost } from "@/lib/auth";
import { site } from "@/lib/config";
import { partnerCode } from "@/lib/partners";
import { isPlanId, visitorPlans } from "@/lib/pricing";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";

export async function generateMetadata() {
  const { t } = await getI18n();
  return pageMeta("/register", `${t("auth.registerTitle")} | ${site.name}`, t("auth.registerSub"));
}

export default async function Register({ searchParams }: { searchParams: Promise<{ plan?: string; from?: string }> }) {
  const { plan, from } = await searchParams;
  // Already logged in (e.g. clicked a plan on the pricing page): go to Account with that plan
  // selected, ready to subscribe, instead of a sign-up form they don't need.
  if (await currentHost()) redirect(`/host/account${isPlanId(plan) ? `?plan=${plan}` : ""}#subscribe`);
  const { t, locale } = await getI18n();
  // Through a partner's link the free trial is 60 days instead of 30.
  const subtitle = partnerCode(from) ? t("auth.registerSubPartner") : t("auth.registerSub");
  const plans = (await visitorPlans(locale)).map(({ id, months, label, perMonthLabel, savePct }) => ({ id, months, label, perMonthLabel, savePct }));
  const schema = graph(siteSchema(), pageSchema("WebPage", "/register", t("auth.registerTitle"), t("auth.registerSub"), locale));
  return (
    <AuthShell schema={schema} title={t("auth.registerTitle")} subtitle={subtitle}>
      <AuthForm mode="register" plans={plans} initialPlan={plan} from={from} />
    </AuthShell>
  );
}
