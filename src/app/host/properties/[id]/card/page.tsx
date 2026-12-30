import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { CURATED } from "@/i18n/config";
import { localTaxName } from "@/i18n/places";
import { getI18n, loadMessages } from "@/i18n/server";
import { makeT } from "@/i18n/translate";
import { cardWorks } from "@/lib/arrivalCard";
import { requireHost } from "@/lib/auth";
import { site } from "@/lib/config";
import { hasPaymentMethods } from "@/lib/payMethods";
import { capFirst } from "@/lib/quick";
import { resolveProperty } from "@/lib/resolve";
import { getProperty } from "@/lib/store";
import PrintCard, { type CardText } from "./PrintCard";

export const dynamic = "force-dynamic";

export default async function CardForApartment({ params }: { params: Promise<{ id: string }> }) {
  const host = await requireHost();
  const { t } = await getI18n();
  const property = await getProperty((await params).id);
  if (!property || property.hostId !== host.id) notFound();
  const rules = resolveProperty(property);
  const texts: Record<string, CardText> = Object.fromEntries(
    await Promise.all(
      Object.entries(CURATED).map(async ([code, label]) => {
        const tt = makeT(code, (await loadMessages(code)).messages);
        return [code, {
          label,
          tax: rules ? capFirst(localTaxName(rules.region.id, rules.region.taxName, code)) : "",
          title: tt("acard.print.title"),
          steps: [tt("acard.print.1"), tt("acard.print.2"), tt("acard.print.3")],
          airbnb: tt("acard.print.airbnb"),
        }];
      }),
    ),
  );
  return (
    <PageBody narrow>
      <PageHeader back={{ href: "/host/properties", label: t("nav.apartments") }} eyebrow={property.name} title={t("acard.title")} description={t("acard.sub")} />
      {!cardWorks(property) ? (
        <p className="note note-warning">{t("acard.percent")}</p>
      ) : (
        <>
          {!hasPaymentMethods(host) && <p className="note note-warning mb-5"><span>{t("err.methodsFirst")} <Link href="/host/payment-methods" className="underline">{t("methods.add")}</Link></span></p>}
          <PrintCard url={`${site.baseUrl}/c/${property.id}`} property={property.name} host={host.businessName || host.name} texts={texts} />
        </>
      )}
    </PageBody>
  );
}
