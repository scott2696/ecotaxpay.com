import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { getI18n } from "@/i18n/server";
import { requireHost } from "@/lib/auth";
import { resolveProperty } from "@/lib/resolve";
import { inOrder } from "@/lib/rooms";
import { listProperties } from "@/lib/store";
import ChooseFirst from "../connect/ChooseFirst";
import ConnectForm from "../connect/ConnectForm";
import { CURATED } from "@/i18n/config";
import { AUTO_DAYS, messageTemplate } from "@/lib/autoMessages";
import { platformName } from "@/lib/platforms";
import AutoMessages from "../connect/AutoMessages";
import PmsPanel from "../connect/PmsPanel";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("nav.calendars") };
}

/** Calendar sync: paste each property's iCal links. The bookings themselves are listed on the dashboard. */
export default async function CalendarsPage({ searchParams }: { searchParams: Promise<{ apt?: string; platform?: string }> }) {
  const { apt, platform } = await searchParams;
  const host = await requireHost();
  const { t, locale } = await getI18n();
  const properties = inOrder(await listProperties(host.id));
  // Only for hosts with a connected system: what the guest will receive, in each language.
  const linked = host.pms ? properties.find((p) => p.pmsListingId) : undefined;
  const soon = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  const templates = linked ? await Promise.all(Object.entries(CURATED).map(async ([code, label]) => ({ code, label, tpl: await messageTemplate(code, host) }))) : [];
  const sample = { url: "https://app.ecotaxpay.com/p/…", guestName: "Anna", amount: "", taxName: (linked && resolveProperty(linked)?.region.taxName) ?? "", checkIn: soon(5), checkOut: soon(9), propertyName: linked?.name ?? "" };
  return (
    <PageBody>
      <PageHeader title={t("nav.calendars")} description={t("connect.intro")} />
      {properties.length > 0 && <PmsPanel current={host.pms?.id} properties={properties.map((p) => ({ id: p.id, name: p.name }))} />}
      {host.pms && linked && <AutoMessages key={host.pms.id} system={host.pms.id} name={platformName(host.pms.id)} current={host.autoMessages} days={AUTO_DAYS} templates={templates} sample={sample} ownText={host.autoText} locale={locale} />}
      <section className="panel panel-pad">
        {properties.length ? (
          <>
            <ConnectForm
              pms={host.pms?.id}
              apartments={properties.map((p) => ({
                id: p.id,
                name: p.name,
                calendars: Object.fromEntries(Object.entries(p.calendars ?? {}).filter((e): e is [string, string] => !!e[1])),
              }))}
              focus={apt && platform ? { apt, platform } : undefined}
            />
            <Link href="/host/properties/new?then=calendars" className="btn btn-quiet btn-sm mt-3 h-auto min-h-8 max-w-full whitespace-normal border border-dashed border-[var(--line-strong)] py-1.5 text-start">
              <Icon name="plus" size={14} /> {t("connect.addApartment")}
            </Link>
          </>
        ) : (
          <ChooseFirst />
        )}
      </section>
    </PageBody>
  );
}
