import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LanguagePicker from "@/components/LanguagePicker";
import { localTaxName } from "@/i18n/places";
import { getI18n, languageOptions } from "@/i18n/server";
import { cardDates, cardWorks } from "@/lib/arrivalCard";
import { linksActive } from "@/lib/auth";
import { hasPaymentMethods } from "@/lib/payMethods";
import { capFirst } from "@/lib/quick";
import { resolveProperty } from "@/lib/resolve";
import { getHost, getProperty } from "@/lib/store";
import StayForm from "./StayForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("guest.metaTitle"), robots: { index: false } };
}

/** Opened by scanning the QR card in the apartment. Shows nothing about other guests or how to get in. */
export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const property = await getProperty((await params).id);
  const host = property?.hostId ? await getHost(property.hostId) : null;
  const rules = property && resolveProperty(property);
  if (!property || !host || !rules || !cardWorks(property)) notFound();
  const { t, locale } = await getI18n();
  const name = host.businessName || host.name;
  const today = new Date().toISOString().slice(0, 10);
  const { min, max } = cardDates(today);
  const closed = !linksActive(host) ? t("guest.pausedText", { name }) : !hasPaymentMethods(host) ? t("guest.noMethods", { name }) : null;
  return (
    <main className="mx-auto max-w-lg space-y-6 px-4 py-8 sm:py-12">
      <div className="flex justify-end">
        <LanguagePicker options={await languageOptions()} />
      </div>
      <header className="text-center">
        <div className="text-sm font-semibold text-[var(--accent)]">{property.name}</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{capFirst(localTaxName(rules.region.id, rules.region.taxName, locale))}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("acard.intro")}</p>
      </header>
      {closed ? <p className="note note-warning">{closed}</p> : <StayForm id={property.id} today={today} min={min} max={max} minTaxableAge={rules.region.minTaxableAge} />}
      <p className="text-center text-xs text-[var(--muted)]">{t("guest.collectedBy", { name })}</p>
    </main>
  );
}
