import { redirect } from "next/navigation";
import { getI18n } from "@/i18n/server";
import { propertyLimit, requireHost } from "@/lib/auth";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { getProperty, listProperties } from "@/lib/store";
import { ownProperties, parentOf } from "@/lib/rooms";
import PropertyForm from "../PropertyForm";
import { platformById } from "@/lib/platforms";
import { countryOptions } from "@/lib/countryOptions";
import { visitorCountry } from "@/lib/geo";

export const dynamic = "force-dynamic";

// ?from=<id> copies another apartment's location, ID setting and arrival guide.
// ?room=<id> adds a room inside that property (hotel, hostel, B&B): unlimited on every plan.
// ?connect=<platform>: came from "Connect calendars": after saving, go straight back to connect that platform.
export default async function NewProperty({ searchParams }: { searchParams: Promise<{ from?: string; room?: string; connect?: string; then?: string }> }) {
  const { from, room, connect, then } = await searchParams;
  const host = await requireHost();
  const { t, locale } = await getI18n();
  // The plan is full: go to the plan controls instead of a form that can't be saved.
  const mine = await listProperties(host.id);
  const found = from ? await getProperty(from) : null;
  const source = found?.hostId === host.id ? found : null;
  const parent = parentOf({ id: "", roomOf: room ?? source?.roomOf }, mine);
  const limit = propertyLimit(host);
  if (!parent && limit !== null && ownProperties(mine).length >= limit) redirect("/host/account?planFull=1#subscription");
  return (
    <PageBody narrow>
      <PageHeader back={{ href: "/host/properties", label: t("nav.apartments") }} title={parent ? t("props.addRoom") : t("props.add")} description={t("props.intro")} />
      {source && (
        <p className="note note-info mb-6">
          {t("props.copiedFrom", { name: source.name })}
        </p>
      )}
      <PropertyForm countries={countryOptions(locale)} parents={ownProperties(mine).map((p) => ({ id: p.id, name: p.name }))} roomOf={parent?.id} template={source ?? parent ?? undefined} homeCountry={source || parent ? null : await visitorCountry()} connectAfter={connect && platformById(connect) ? connect : undefined} returnToCalendars={then === "calendars"} />
    </PageBody>
  );
}
