import { useI18n } from "~/i18n";
import type { HostView } from "~/lib/types";
import type { Tone } from "~/ui/theme";

export function usePlanStatus({ plan }: HostView): { label: string; tone: Tone } {
  const { t } = useI18n();
  if (plan.admin) return { label: t("account.badge.admin"), tone: "good" };
  if (plan.status === "past_due") return { label: t("account.badge.failed"), tone: "bad" };
  if (plan.cancelling && plan.active) return { label: t("account.badge.cancelling"), tone: "warn" };
  if (plan.status === "trialing" && plan.periodEnd) return { label: t.plural("trial.daysLeft", Math.max(0, Math.ceil((Date.parse(plan.periodEnd) - Date.now()) / 86_400_000))), tone: "good" };
  if (plan.active) return { label: t("account.badge.active"), tone: "good" };
  return { label: t(plan.status === "canceled" ? "account.badge.ended" : "account.badge.none"), tone: "warn" };
}
