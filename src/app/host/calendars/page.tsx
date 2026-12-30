import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { getI18n } from "@/i18n/server";
import { requireHost } from "@/lib/auth";
import { inOrder } from "@/lib/rooms";
import { listProperties } from "@/lib/store";
import ChooseFirst from "../connect/ChooseFirst";
import ConnectForm from "../connect/ConnectForm";
import PmsPanel from "../connect/PmsPanel";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("nav.calendars") };
}

/** Calendar sync: paste each property's iCal links. The bookings themselves are listed on the dashboard. */
export default async function CalendarsPage({ searchParams }: { searchParams: Promise<{ apt?: string; platform?: string }> }) {
  const { apt, platform } = await searchParams;
  const host = await requireHost();
  const { t } = await getI18n();
  const properties = inOrder(await listProperties(host.id));
  return (
    <PageBody>
      <PageHeader title={t("nav.calendars")} description={t("connect.intro")} />
      {properties.length > 0 && <PmsPanel current={host.pms?.id} properties={properties.map((p) => ({ id: p.id, name: p.name }))} />}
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
