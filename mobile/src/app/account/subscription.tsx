import * as Linking from "expo-linking";
import { useState } from "react";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { refreshAll } from "~/lib/query";
import { useMe } from "~/lib/session";
import { usePlanStatus } from "~/parts/planStatus";
import { Btn, Card, Confirm, Fact, Muted, Note, Pill, Screen, useToast } from "~/ui";

/** The plan as it is, and cancelling it. Nothing is sold in the app (App Store and Google Play rules). */
export default function Subscription() {
  const { t, m, day } = useI18n();
  const me = useMe();
  const { plan } = me.host;
  const status = usePlanStatus(me.host);
  const toast = useToast();
  const [ask, setAsk] = useState(false);
  const end = plan.periodEnd ? day(plan.periodEnd, { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <Screen>
      <Card style={{ gap: 6 }}>
        <Pill label={status.label} tone={status.tone} />
        {plan.admin ? <Muted style={{ marginTop: 8 }}>{t("account.adminText")}</Muted> : (
          <>
            {plan.manager && <Fact label={t("account.subscription")}>{t("plan.manager.name")}</Fact>}
            {!!plan.price && <Fact label={t("rates.col.rate")}>{`${plan.price} / ${plan.months === 1 ? t("plan.per.month") : plan.months === 12 ? t("plan.per.year") : t("plan.per.months", { count: plan.months })}`}</Fact>}
            {plan.limit !== null && <Fact label={m("m.properties")}>{`${me.ownProperties} / ${plan.limit}`}</Fact>}
          </>
        )}
      </Card>
      {!plan.admin && plan.status === "past_due" && <Note tone="bad">{t("gate.failedTitle")}</Note>}
      {!plan.admin && plan.cancelling && !!end && <Note tone="warn">{t("account.accessUntil", { date: end })}</Note>}
      {!plan.admin && !plan.cancelling && plan.status === "trialing" && !!end && <Note>{m("m.trialEnds", { date: end })}</Note>}
      {!plan.admin && !plan.cancelling && plan.status === "active" && !!end && !!plan.price && <Note>{t("account.nextCharge", { amount: plan.price, date: end })}</Note>}
      <Btn full kind="secondary" icon="mail" label={m("m.emailSupport")} onPress={() => Linking.openURL(`mailto:${me.site.support}`)} />
      {!plan.admin && plan.active && !plan.cancelling && <Btn full kind="quiet" label={t("account.cancel")} onPress={() => setAsk(true)} testID="cancel" />}
      <Confirm open={ask} onClose={() => setAsk(false)} title={t("account.cancel")} text={t("account.cancelConfirmText")} yes={t("account.cancelConfirm")} danger onYes={async () => { await api("/api/mobile/v1/account", { method: "POST", body: { action: "cancel" } }); await refreshAll(); toast(t("account.badge.cancelling")); }} />
    </Screen>
  );
}
