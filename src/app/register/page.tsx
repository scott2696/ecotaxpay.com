import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";
import { getI18n } from "@/i18n/server";
import { currentHost } from "@/lib/auth";
import { site } from "@/lib/config";
import { adSource } from "@/lib/adSource";
import { trialDaysFor } from "@/lib/partners";
import { isPlanChoice, MANAGER_PLAN, TRIAL_DAYS, visitorManagerPrice, visitorPlans } from "@/lib/pricing";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";

export async function generateMetadata() {
  const { t } = await getI18n();
  return pageMeta("/register", `${t("auth.registerTitle")} | ${site.name}`, t("auth.registerSub"));
}

export default async function Register({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const plan = typeof params.plan === "string" ? params.plan : undefined;
  // ?from=… or, for an ad that links straight here, its utm_ / gclid tags.
  const query = new URLSearchParams(Object.entries(params).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])));
  const from = adSource(query) ?? undefined;
  // Already logged in (e.g. clicked a plan on the pricing page): go to Account with that plan
  // selected, ready to subscribe, instead of a sign-up form they don't need.
  if (await currentHost()) redirect(`/host/account${isPlanChoice(plan) ? `?plan=${plan}` : ""}#subscribe`);
  const { t, locale } = await getI18n();
  // Through a partner's link the free trial is 60 days instead of 30.
  const partner = trialDaysFor(from) > TRIAL_DAYS;
  const subtitle = plan === MANAGER_PLAN.id ? t(partner ? "gate.trialNotePartner" : "gate.trialNote") : partner ? t("auth.registerSubPartner") : t("auth.registerSub");
  const plans = (await visitorPlans(locale)).map(({ id, months, label, perMonthLabel, savePct }) => ({ id, months, label, perMonthLabel, savePct }));
  const manager = { ...(await visitorManagerPrice(locale)), min: MANAGER_PLAN.min, max: MANAGER_PLAN.max };
  const schema = graph(siteSchema(), pageSchema("WebPage", "/register", t("auth.registerTitle"), t("auth.registerSub"), locale));
  return (
    <AuthShell schema={schema} title={t(plan === MANAGER_PLAN.id ? "auth.registerManager" : "auth.registerTitle")} subtitle={subtitle}>
      <AuthForm mode="register" plans={plans} initialPlan={plan} from={from} manager={manager} trialDays={trialDaysFor(from)} />
    </AuthShell>
  );
}
