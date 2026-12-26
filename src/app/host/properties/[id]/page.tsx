import { getI18n } from "@/i18n/server";
import { requireHost } from "@/lib/auth";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { notFound } from "next/navigation";
import { getProperty, listProperties } from "@/lib/store";
import { ownProperties, parentOf, roomsIn } from "@/lib/rooms";
import { countryOptions } from "@/lib/countryOptions";
import PropertyForm from "../PropertyForm";

export const dynamic = "force-dynamic";

export default async function EditProperty({ params }: { params: Promise<{ id: string }> }) {
  const host = await requireHost();
  const { t, locale } = await getI18n();
  const property = await getProperty((await params).id);
  if (!property || property.hostId !== host.id) notFound();
  const mine = await listProperties(host.id);
  // A property that has rooms can't become a room itself.
  const parents = roomsIn(property.id, mine).length ? [] : ownProperties(mine).filter((p) => p.id !== property.id).map((p) => ({ id: p.id, name: p.name }));
  return (
    <PageBody narrow>
      <PageHeader back={{ href: "/host/properties", label: t("nav.apartments") }} eyebrow={t("props.edit")} title={property.name} />
      <PropertyForm countries={countryOptions(locale)} property={property} parents={parents} roomOf={parentOf(property, mine)?.id} />
    </PageBody>
  );
}
